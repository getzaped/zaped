import { randomBytes } from "node:crypto";

import { ORPCError } from "@orpc/server";
import { closeDb, createDb } from "@zaped/db";
import { JOBS, JobClient } from "@zaped/jobs";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

import {
  CALENDAR_ERRORS,
  CALENDAR_SYNC,
  CalendarConnectClient,
  CalendarConnectResult,
  CalendarConnectionStatus,
  CalendarSyncMode,
  CalendarSyncOutcome,
  GOOGLE_OAUTH,
  GoogleCalendarErrorReason,
} from "../constants/calendar";
import { GoogleCalendarClient } from "../integrations/google/calendar.client";
import { GoogleCalendarError } from "../integrations/google/calendar.error";
import { GoogleOAuth } from "../integrations/google/oauth.client";
import { TokenCipher } from "../integrations/token.cipher";
import { Repository } from "../repositories/repository";
import { CalendarChannelService } from "./calendar-channel.service";
import { CalendarConnectionService } from "./calendar-connection.service";
import { CalendarCredentialService } from "./calendar-credential.service";

const RETURN_URL = "http://localhost:3001/settings";
const APP_RETURN_URL = "com.orblabs.zaped://integrations/google";

const db = createDb({ DATABASE_URL: "postgres://localhost:1/never-connected" });
const repository = new Repository(db);
const oauth = new GoogleOAuth({ clientId: "client-id", clientSecret: "secret", redirectUrl: "" });
const cipher = new TokenCipher(randomBytes(32).toString("base64"));
const credentials = new CalendarCredentialService(repository.calendarConnection, oauth, cipher);
const jobs = new JobClient({ systemDatabaseUrl: "postgres://localhost:1/never-connected" });
const channels = new CalendarChannelService(
  repository.calendarChannel,
  repository.calendar,
  repository.calendarConnection,
  new GoogleCalendarClient(),
  credentials,
  jobs,
  null,
);
const serviceWith = (appReturnUrl: string | null) =>
  new CalendarConnectionService(
    repository.calendarConnection,
    repository.calendarOAuthState,
    oauth,
    credentials,
    jobs,
    channels,
    RETURN_URL,
    appReturnUrl,
  );
const service = serviceWith(APP_RETURN_URL);

const NOW = new Date("2026-11-20T00:00:00.000Z");
const USER_ID = "user-1";
const STATE_ID = "6f1d3c1e-8a52-4a8e-9a43-2a3f6f0b9e11";

const state = {
  id: STATE_ID,
  codeVerifier: "verifier-1",
  client: CalendarConnectClient.WEB,
  expiresAt: new Date(NOW.getTime() + GOOGLE_OAUTH.STATE_TTL_MS),
  createdAt: NOW,
  userId: USER_ID,
};

const tokens = {
  refreshToken: "1//refresh",
  accessToken: "ya29.access",
  accessTokenExpiresAt: new Date("2026-11-20T01:00:00.000Z"),
  scope: GOOGLE_OAUTH.SCOPES.join(" "),
  idToken: "id-token",
};

const connection = {
  id: "connection-1",
  googleAccountId: "google-1",
  email: "me@gmail.com",
  scope: tokens.scope,
  refreshToken: cipher.seal(tokens.refreshToken),
  accessToken: cipher.seal(tokens.accessToken),
  accessTokenExpiresAt: tokens.accessTokenExpiresAt,
  status: CalendarConnectionStatus.ACTIVE,
  lastError: null,
  lastSyncedAt: null,
  createdAt: NOW,
  updatedAt: NOW,
  userId: USER_ID,
};

const syncJob = {
  workflow: JOBS.WORKFLOWS.CALENDAR_SYNC_CONNECTION,
  queue: JOBS.QUEUES.CALENDAR_SYNC.NAME,
  key: "connection-1",
};

const handle = {
  workflowID: "workflow-1",
  getStatus: async () => null,
  getResult: async (): Promise<unknown> => null,
};

const googleError = (reason: GoogleCalendarErrorReason, status: number) =>
  new GoogleCalendarError(reason, status, {});

const spies = () => ({
  consume: vi.spyOn(repository.calendarOAuthState, "consume").mockResolvedValue(state),
  findClient: vi
    .spyOn(repository.calendarOAuthState, "findClient")
    .mockResolvedValue(CalendarConnectClient.WEB),
  exchange: vi.spyOn(oauth, "exchange").mockResolvedValue(tokens),
  identify: vi
    .spyOn(oauth, "identify")
    .mockResolvedValue({ googleAccountId: "google-1", email: "me@gmail.com" }),
  revoke: vi.spyOn(oauth, "revoke").mockResolvedValue(),
  upsert: vi
    .spyOn(repository.calendarConnection, "upsertForGoogleAccount")
    .mockResolvedValue({ id: "connection-1" }),
  findOwned: vi.spyOn(repository.calendarConnection, "findOwned").mockResolvedValue(connection),
  deleteOwned: vi.spyOn(repository.calendarConnection, "deleteOwned").mockResolvedValue(connection),
  enqueue: vi.spyOn(jobs, "enqueue").mockResolvedValue(handle),
  stopChannels: vi.spyOn(channels, "stopForConnection").mockResolvedValue(),
  run: vi
    .spyOn(jobs, "run")
    .mockResolvedValue({ finished: true, result: CalendarSyncOutcome.SYNCED }),
});

let mocks: ReturnType<typeof spies>;

beforeEach(() => {
  vi.restoreAllMocks();
  vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
  mocks = spies();
});

afterAll(async () => {
  vi.useRealTimers();
  await closeDb(db);
});

describe("CalendarConnectionService.connect", () => {
  const stateSpies = () => ({
    deleteExpired: vi.spyOn(repository.calendarOAuthState, "deleteExpired").mockResolvedValue(),
    create: vi.spyOn(repository.calendarOAuthState, "create").mockResolvedValue({ id: STATE_ID }),
    verifier: vi.spyOn(oauth, "createVerifier").mockResolvedValue({
      codeVerifier: "verifier-1",
      codeChallenge: "challenge-1",
    }),
  });

  it("stores a short-lived state with the verifier and returns the consent url", async () => {
    const { deleteExpired, create } = stateSpies();

    const { url } = await service.connect(USER_ID, { client: CalendarConnectClient.WEB });

    expect(deleteExpired).toHaveBeenCalledWith(USER_ID, NOW);
    expect(create).toHaveBeenCalledWith(
      USER_ID,
      "verifier-1",
      state.expiresAt,
      CalendarConnectClient.WEB,
    );
    expect(new URL(url).searchParams.get("state")).toBe(STATE_ID);
    expect(new URL(url).searchParams.get("code_challenge")).toBe("challenge-1");
  });

  it("remembers that the app started the connect", async () => {
    const { create } = stateSpies();
    await service.connect(USER_ID, { client: CalendarConnectClient.APP });
    expect(create).toHaveBeenCalledWith(
      USER_ID,
      "verifier-1",
      state.expiresAt,
      CalendarConnectClient.APP,
    );
  });

  it("rejects an app connect when no app return link is set", async () => {
    const { create } = stateSpies();
    const error = await serviceWith(null)
      .connect(USER_ID, { client: CalendarConnectClient.APP })
      .catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ORPCError);
    expect(error).toMatchObject({
      code: "BAD_REQUEST",
      message: CALENDAR_ERRORS.APP_RETURN_UNAVAILABLE,
    });
    expect(create).not.toHaveBeenCalled();
  });
});

describe("CalendarConnectionService.completeConnect", () => {
  it("saves the connection with sealed tokens", async () => {
    const outcome = await service.completeConnect(USER_ID, { state: STATE_ID, code: "code-1" });

    expect(mocks.consume).toHaveBeenCalledWith(USER_ID, STATE_ID, NOW);
    expect(mocks.exchange).toHaveBeenCalledWith("code-1", "verifier-1");
    expect(mocks.identify).toHaveBeenCalledWith("id-token");
    const [saved] = mocks.upsert.mock.calls[0] ?? [];
    expect(saved).toMatchObject({
      userId: USER_ID,
      googleAccountId: "google-1",
      email: "me@gmail.com",
      scope: tokens.scope,
      accessTokenExpiresAt: tokens.accessTokenExpiresAt,
    });
    expect(saved && cipher.open(saved.refreshToken)).toBe(tokens.refreshToken);
    expect(saved && cipher.open(saved.accessToken)).toBe(tokens.accessToken);
    expect(mocks.enqueue).toHaveBeenCalledWith(
      syncJob,
      "connection-1",
      CalendarSyncMode.INCREMENTAL,
    );
    expect(outcome).toEqual({
      result: CalendarConnectResult.CONNECTED,
      connectionId: "connection-1",
    });
  });

  it("fails a state that is not an id without touching the database", async () => {
    const outcome = await service.completeConnect(USER_ID, { state: "forged", code: "code-1" });
    expect(outcome).toEqual({ result: CalendarConnectResult.FAILED });
    expect(mocks.consume).not.toHaveBeenCalled();
  });

  it("fails an unknown, expired or used state without calling google", async () => {
    mocks.consume.mockResolvedValue(undefined);
    const outcome = await service.completeConnect(USER_ID, { state: STATE_ID, code: "code-1" });
    expect(outcome).toEqual({ result: CalendarConnectResult.FAILED });
    expect(mocks.exchange).not.toHaveBeenCalled();
  });

  it("reports a denied consent", async () => {
    const outcome = await service.completeConnect(USER_ID, {
      state: STATE_ID,
      error: "access_denied",
    });
    expect(outcome).toEqual({ result: CalendarConnectResult.DENIED });
    expect(mocks.exchange).not.toHaveBeenCalled();
    expect(mocks.enqueue).not.toHaveBeenCalled();
  });

  it("revokes and denies a grant missing a calendar scope", async () => {
    mocks.exchange.mockResolvedValue({ ...tokens, scope: "openid email" });
    const outcome = await service.completeConnect(USER_ID, { state: STATE_ID, code: "code-1" });
    expect(mocks.revoke).toHaveBeenCalledWith(tokens.refreshToken);
    expect(mocks.upsert).not.toHaveBeenCalled();
    expect(outcome).toEqual({ result: CalendarConnectResult.DENIED });
  });

  it("fails when google rejects the code", async () => {
    mocks.exchange.mockRejectedValue(googleError(GoogleCalendarErrorReason.UNAUTHORIZED, 400));
    const outcome = await service.completeConnect(USER_ID, { state: STATE_ID, code: "code-1" });
    expect(outcome).toEqual({ result: CalendarConnectResult.FAILED });
    expect(mocks.upsert).not.toHaveBeenCalled();
    expect(mocks.enqueue).not.toHaveBeenCalled();
  });
});

describe("CalendarConnectionService.callbackLocation", () => {
  const paramsOf = (location: string) => Object.fromEntries(new URL(location).searchParams);

  it("returns to settings with the new connection", async () => {
    const location = await service.callbackLocation(USER_ID, { state: STATE_ID, code: "code-1" });
    expect(location.startsWith(RETURN_URL)).toBe(true);
    expect(paramsOf(location)).toEqual({ calendar: "connected", connection: "connection-1" });
  });

  it("returns a denial without a connection", async () => {
    const location = await service.callbackLocation(USER_ID, {
      state: STATE_ID,
      error: "access_denied",
    });
    expect(paramsOf(location)).toEqual({ calendar: "denied" });
  });

  it("fails without a signed-in user", async () => {
    const location = await service.callbackLocation(undefined, { state: STATE_ID, code: "code-1" });
    expect(paramsOf(location)).toEqual({ calendar: "failed" });
    expect(mocks.consume).not.toHaveBeenCalled();
  });

  it("hands an app connect back to the app without finishing it", async () => {
    mocks.findClient.mockResolvedValue(CalendarConnectClient.APP);
    const location = await service.callbackLocation(undefined, { state: STATE_ID, code: "code-1" });
    expect(location.startsWith(APP_RETURN_URL)).toBe(true);
    expect(paramsOf(location)).toEqual({ state: STATE_ID, code: "code-1" });
    expect(mocks.findClient).toHaveBeenCalledWith(STATE_ID, NOW);
    expect(mocks.consume).not.toHaveBeenCalled();
    expect(mocks.exchange).not.toHaveBeenCalled();
  });

  it("passes google's error back to the app", async () => {
    mocks.findClient.mockResolvedValue(CalendarConnectClient.APP);
    const location = await service.callbackLocation(undefined, {
      state: STATE_ID,
      error: "access_denied",
    });
    expect(paramsOf(location)).toEqual({ state: STATE_ID, error: "access_denied" });
  });

  it("returns to settings when the state is unknown", async () => {
    mocks.findClient.mockResolvedValue(undefined);
    const location = await service.callbackLocation(undefined, { state: STATE_ID, code: "code-1" });
    expect(location.startsWith(RETURN_URL)).toBe(true);
    expect(paramsOf(location)).toEqual({ calendar: "failed" });
  });
});

describe("CalendarConnectionService.disconnect", () => {
  it("revokes the refresh token, then deletes the connection", async () => {
    await expect(service.disconnect(USER_ID, { id: connection.id })).resolves.toEqual({
      id: connection.id,
      revoked: true,
    });
    expect(mocks.revoke).toHaveBeenCalledWith(tokens.refreshToken);
    expect(mocks.deleteOwned).toHaveBeenCalledWith(USER_ID, connection.id);
    expect(mocks.stopChannels).toHaveBeenCalledWith(connection);
    const [stopOrder] = mocks.stopChannels.mock.invocationCallOrder;
    const [revokeFirst] = mocks.revoke.mock.invocationCallOrder;
    expect(stopOrder).toBeLessThan(revokeFirst ?? 0);
    const [revokeOrder] = mocks.revoke.mock.invocationCallOrder;
    const [deleteOrder] = mocks.deleteOwned.mock.invocationCallOrder;
    expect(deleteOrder).toBeGreaterThan(revokeOrder ?? Infinity);
  });

  it("still deletes when google rejects the revoke", async () => {
    mocks.revoke.mockRejectedValue(googleError(GoogleCalendarErrorReason.UNKNOWN, 400));
    await expect(service.disconnect(USER_ID, { id: connection.id })).resolves.toEqual({
      id: connection.id,
      revoked: false,
    });
    expect(mocks.deleteOwned).toHaveBeenCalledWith(USER_ID, connection.id);
  });

  it("keeps the connection when revoking fails for another reason", async () => {
    vi.spyOn(cipher, "open").mockImplementation(() => {
      throw new Error("unreadable token");
    });
    await expect(service.disconnect(USER_ID, { id: connection.id })).rejects.toThrow(
      "unreadable token",
    );
    expect(mocks.deleteOwned).not.toHaveBeenCalled();
  });

  it("rejects a connection the user does not own", async () => {
    mocks.findOwned.mockResolvedValue(undefined);
    await expect(service.disconnect(USER_ID, { id: connection.id })).rejects.toBeInstanceOf(
      ORPCError,
    );
    expect(mocks.revoke).not.toHaveBeenCalled();
    expect(mocks.deleteOwned).not.toHaveBeenCalled();
  });
});

describe("CalendarConnectionService.sync", () => {
  it("queues an incremental sync and returns its outcome", async () => {
    await expect(service.sync(USER_ID, { id: connection.id })).resolves.toEqual({
      outcome: CalendarSyncOutcome.SYNCED,
    });
    expect(mocks.run).toHaveBeenCalledWith(
      syncJob,
      CALENDAR_SYNC.WAIT_MS,
      connection.id,
      CalendarSyncMode.INCREMENTAL,
    );
  });

  it("reports a sync still running as queued", async () => {
    mocks.run.mockResolvedValue({ finished: false });
    await expect(service.sync(USER_ID, { id: connection.id })).resolves.toEqual({
      outcome: CalendarSyncOutcome.QUEUED,
    });
  });

  it("rejects a result that is not a sync outcome", async () => {
    mocks.run.mockResolvedValue({ finished: true, result: "DONE" });
    await expect(service.sync(USER_ID, { id: connection.id })).rejects.toThrow();
  });

  it("rejects a connection the user does not own", async () => {
    mocks.findOwned.mockResolvedValue(undefined);
    await expect(service.sync(USER_ID, { id: connection.id })).rejects.toBeInstanceOf(ORPCError);
    expect(mocks.run).not.toHaveBeenCalled();
  });
});
