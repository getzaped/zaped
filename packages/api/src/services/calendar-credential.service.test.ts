import { randomBytes } from "node:crypto";

import { closeDb, createDb } from "@zaped/db";
import { OAuth2Client } from "google-auth-library";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

import { GoogleCalendarErrorReason } from "../constants/calendar";
import { GoogleCalendarError } from "../integrations/google/calendar.error";
import { GoogleOAuth } from "../integrations/google/oauth.client";
import { TokenCipher } from "../integrations/token.cipher";
import { Repository } from "../repositories/repository";
import { CalendarCredentialService } from "./calendar-credential.service";

const db = createDb({ DATABASE_URL: "postgres://localhost:1/never-connected" });
const repository = new Repository(db);
const oauth = new GoogleOAuth({ clientId: "client-id", clientSecret: "secret", redirectUrl: "" });
const cipher = new TokenCipher(randomBytes(32).toString("base64"));
const service = new CalendarCredentialService(repository.calendarConnection, oauth, cipher);

const expiresAt = new Date("2026-11-20T01:00:00.000Z");
const client = new OAuth2Client();

const connection = {
  id: "connection-1",
  refreshToken: cipher.seal("1//refresh"),
  accessToken: cipher.seal("ya29.access"),
  accessTokenExpiresAt: expiresAt,
};

beforeEach(() => {
  vi.restoreAllMocks();
});

afterAll(async () => {
  await closeDb(db);
});

const saveAccessToken = () =>
  vi.spyOn(repository.calendarConnection, "saveAccessToken").mockResolvedValue();

describe("CalendarCredentialService.clientFor", () => {
  it("opens the stored tokens and keeps an unchanged access token", async () => {
    const authorize = vi
      .spyOn(oauth, "authorize")
      .mockResolvedValue({ client, accessToken: "ya29.access", accessTokenExpiresAt: expiresAt });
    const save = saveAccessToken();

    await expect(service.clientFor(connection)).resolves.toBe(client);
    expect(authorize).toHaveBeenCalledWith({
      refreshToken: "1//refresh",
      accessToken: "ya29.access",
      accessTokenExpiresAt: expiresAt,
    });
    expect(save).not.toHaveBeenCalled();
  });

  it("seals and saves a refreshed access token", async () => {
    const refreshedAt = new Date("2026-11-20T02:00:00.000Z");
    vi.spyOn(oauth, "authorize").mockResolvedValue({
      client,
      accessToken: "ya29.fresh",
      accessTokenExpiresAt: refreshedAt,
    });
    const save = saveAccessToken();

    await service.clientFor(connection);

    const [id, sealed, savedExpiry] = save.mock.calls[0] ?? [];
    expect(id).toBe(connection.id);
    expect(sealed).not.toBe("ya29.fresh");
    expect(sealed && cipher.open(sealed)).toBe("ya29.fresh");
    expect(savedExpiry).toEqual(refreshedAt);
  });

  it("passes on a refresh google rejects", async () => {
    const rejected = new GoogleCalendarError(GoogleCalendarErrorReason.UNAUTHORIZED, 400, {});
    vi.spyOn(oauth, "authorize").mockRejectedValue(rejected);
    const save = saveAccessToken();

    await expect(service.clientFor(connection)).rejects.toBe(rejected);
    expect(save).not.toHaveBeenCalled();
  });

  it("refuses tokens sealed with another key", async () => {
    const authorize = vi.spyOn(oauth, "authorize");
    const otherCipher = new TokenCipher(randomBytes(32).toString("base64"));

    await expect(
      service.clientFor({ ...connection, accessToken: otherCipher.seal("ya29.access") }),
    ).rejects.toThrow();
    expect(authorize).not.toHaveBeenCalled();
  });
});
