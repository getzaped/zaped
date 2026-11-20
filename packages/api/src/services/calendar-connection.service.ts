import { ORPCError } from "@orpc/server";

import {
  CALENDAR_ERRORS,
  CalendarConnectResult,
  CalendarSyncMode,
  GOOGLE_OAUTH,
} from "../constants/calendar";
import type {
  CalendarConnectOutcome,
  CalendarConnectionIdInput,
  CompleteConnectInput,
} from "../dto/calendar.dto";
import { GoogleCalendarError } from "../integrations/google/calendar.error";
import type { GoogleOAuth, GoogleTokens } from "../integrations/google/oauth.client";
import type { CalendarConnectionRepository } from "../repositories/calendar-connection.repository";
import type { CalendarOAuthStateRepository } from "../repositories/calendar-oauth-state.repository";
import type { CalendarCredentialService } from "./calendar-credential.service";
import type { CalendarSyncService } from "./calendar-sync.service";

const ignoreGoogleError = (error: unknown) => {
  if (!(error instanceof GoogleCalendarError)) throw error;
};

export class CalendarConnectionService {
  constructor(
    private readonly connections: CalendarConnectionRepository,
    private readonly oauthStates: CalendarOAuthStateRepository,
    private readonly oauth: GoogleOAuth,
    private readonly credentials: CalendarCredentialService,
    private readonly calendarSync: CalendarSyncService,
  ) {}

  async connect(userId: string) {
    const now = new Date();
    await this.oauthStates.deleteExpired(userId, now);
    const { codeVerifier, codeChallenge } = await this.oauth.createVerifier();
    const expiresAt = new Date(now.getTime() + GOOGLE_OAUTH.STATE_TTL_MS);
    const state = await this.oauthStates.create(userId, codeVerifier, expiresAt);
    if (!state) throw new ORPCError("INTERNAL_SERVER_ERROR");
    return { url: this.oauth.authUrl(state.id, codeChallenge) };
  }

  async completeConnect(
    userId: string,
    input: CompleteConnectInput,
  ): Promise<CalendarConnectOutcome> {
    const state = await this.oauthStates.consume(userId, input.state, new Date());
    if (!state) return { result: CalendarConnectResult.FAILED };
    if (input.error || !input.code) return { result: CalendarConnectResult.DENIED };

    const tokens = await this.exchange(input.code, state.codeVerifier);
    if (!tokens) return { result: CalendarConnectResult.FAILED };
    if (!this.oauth.hasCalendarScopes(tokens.scope)) {
      await this.oauth.revoke(tokens.refreshToken).catch(ignoreGoogleError);
      return { result: CalendarConnectResult.DENIED };
    }

    const identity = await this.oauth.identify(tokens.idToken);
    const connection = await this.connections.upsertForGoogleAccount({
      userId,
      ...identity,
      scope: tokens.scope,
      ...this.credentials.seal(tokens),
    });
    if (!connection) throw new ORPCError("INTERNAL_SERVER_ERROR");
    return { result: CalendarConnectResult.CONNECTED, connectionId: connection.id };
  }

  async disconnect(userId: string, { id }: CalendarConnectionIdInput) {
    const connection = await this.findOwned(userId, id);
    await this.credentials.revoke(connection).catch(ignoreGoogleError);
    await this.connections.deleteOwned(userId, id);
    return { id };
  }

  async sync(userId: string, { id }: CalendarConnectionIdInput) {
    await this.findOwned(userId, id);
    return this.calendarSync.syncConnection(id, CalendarSyncMode.INCREMENTAL);
  }

  private async findOwned(userId: string, id: string) {
    const connection = await this.connections.findOwned(userId, id);
    if (!connection) {
      throw new ORPCError("NOT_FOUND", { message: CALENDAR_ERRORS.CONNECTION_NOT_FOUND });
    }
    return connection;
  }

  private async exchange(code: string, codeVerifier: string): Promise<GoogleTokens | null> {
    try {
      return await this.oauth.exchange(code, codeVerifier);
    } catch (error) {
      ignoreGoogleError(error);
      return null;
    }
  }
}
