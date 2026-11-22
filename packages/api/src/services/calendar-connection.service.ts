import { ORPCError } from "@orpc/server";
import type { JobClient } from "@zaped/jobs";

import {
  CALENDAR_CONNECT_RETURN,
  CALENDAR_ERRORS,
  CALENDAR_SYNC,
  CalendarConnectClient,
  CalendarConnectResult,
  CalendarSyncMode,
  CalendarSyncOutcome,
  GOOGLE_OAUTH,
} from "../constants/calendar";
import {
  calendarSyncOutcome,
  oauthStateId,
  type CalendarConnectInput,
  type CalendarConnectOutcome,
  type CalendarConnectionIdInput,
  type GoogleCallbackInput,
} from "../dto/calendar.dto";
import { GoogleCalendarError } from "../integrations/google/calendar.error";
import type { GoogleOAuth, GoogleTokens } from "../integrations/google/oauth.client";
import type { CalendarConnectionRepository } from "../repositories/calendar-connection.repository";
import type { CalendarOAuthStateRepository } from "../repositories/calendar-oauth-state.repository";
import type { CalendarChannelService } from "./calendar-channel.service";
import type { CalendarCredentialService } from "./calendar-credential.service";
import { calendarSyncJob as syncJob } from "./calendar-jobs";

const failed: CalendarConnectOutcome = { result: CalendarConnectResult.FAILED };

const ignoreGoogleError = (error: unknown) => {
  if (!(error instanceof GoogleCalendarError)) throw error;
};

export class CalendarConnectionService {
  constructor(
    private readonly connections: CalendarConnectionRepository,
    private readonly oauthStates: CalendarOAuthStateRepository,
    private readonly oauth: GoogleOAuth,
    private readonly credentials: CalendarCredentialService,
    private readonly jobs: JobClient,
    private readonly calendarChannels: CalendarChannelService,
    private readonly returnUrl: string,
    private readonly appReturnUrl: string | null,
  ) {}

  async connect(userId: string, { client }: CalendarConnectInput) {
    if (client === CalendarConnectClient.APP && !this.appReturnUrl) {
      throw new ORPCError("BAD_REQUEST", { message: CALENDAR_ERRORS.APP_RETURN_UNAVAILABLE });
    }
    const now = new Date();
    await this.oauthStates.deleteExpired(userId, now);
    const { codeVerifier, codeChallenge } = await this.oauth.createVerifier();
    const expiresAt = new Date(now.getTime() + GOOGLE_OAUTH.STATE_TTL_MS);
    const state = await this.oauthStates.create(userId, codeVerifier, expiresAt, client);
    if (!state) throw new ORPCError("INTERNAL_SERVER_ERROR");
    return { url: this.oauth.authUrl(state.id, codeChallenge) };
  }

  async completeConnect(
    userId: string,
    input: GoogleCallbackInput,
  ): Promise<CalendarConnectOutcome> {
    const stateId = oauthStateId.safeParse(input.state);
    if (!stateId.success) return failed;
    const state = await this.oauthStates.consume(userId, stateId.data, new Date());
    if (!state) return failed;
    if (input.error || !input.code) return { result: CalendarConnectResult.DENIED };

    const tokens = await this.exchange(input.code, state.codeVerifier);
    if (!tokens) return failed;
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
    await this.jobs.enqueue(syncJob(connection.id), connection.id, CalendarSyncMode.INCREMENTAL);
    return { result: CalendarConnectResult.CONNECTED, connectionId: connection.id };
  }

  async callbackLocation(userId: string | undefined, input: GoogleCallbackInput) {
    if (this.appReturnUrl && (await this.startedInApp(input.state))) {
      return this.appLocation(this.appReturnUrl, input);
    }
    const outcome = userId ? await this.completeConnect(userId, input) : failed;
    return this.returnLocation(outcome);
  }

  private async startedInApp(state: string | undefined) {
    const stateId = oauthStateId.safeParse(state);
    if (!stateId.success) return false;
    const client = await this.oauthStates.findClient(stateId.data, new Date());
    return client === CalendarConnectClient.APP;
  }

  private appLocation(appReturnUrl: string, input: GoogleCallbackInput) {
    const url = new URL(appReturnUrl);
    for (const param of CALENDAR_CONNECT_RETURN.APP_PARAMS) {
      const value = input[param];
      if (value) url.searchParams.set(param, value);
    }
    return url.href;
  }

  private returnLocation(outcome: CalendarConnectOutcome) {
    const url = new URL(this.returnUrl);
    url.searchParams.set(CALENDAR_CONNECT_RETURN.RESULT_PARAM, outcome.result.toLowerCase());
    if (outcome.result === CalendarConnectResult.CONNECTED) {
      url.searchParams.set(CALENDAR_CONNECT_RETURN.CONNECTION_PARAM, outcome.connectionId);
    }
    return url.href;
  }

  async disconnect(userId: string, { id }: CalendarConnectionIdInput) {
    const connection = await this.findOwned(userId, id);
    await this.calendarChannels.stopForConnection(connection);
    const revoked = await this.credentials
      .revoke(connection)
      .then(() => true)
      .catch((error: unknown) => {
        ignoreGoogleError(error);
        return false;
      });
    await this.connections.deleteOwned(userId, id);
    return { id, revoked };
  }

  async sync(userId: string, { id }: CalendarConnectionIdInput) {
    await this.findOwned(userId, id);
    const run = await this.jobs.run(
      syncJob(id),
      CALENDAR_SYNC.WAIT_MS,
      id,
      CalendarSyncMode.INCREMENTAL,
    );
    if (!run.finished) return { outcome: CalendarSyncOutcome.QUEUED };
    return { outcome: calendarSyncOutcome.parse(run.result) };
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
