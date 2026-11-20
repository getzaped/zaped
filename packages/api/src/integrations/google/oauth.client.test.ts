import { LoginTicket, OAuth2Client, type TokenPayload } from "google-auth-library";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { GOOGLE_OAUTH, GoogleCalendarErrorReason } from "../../constants/calendar";
import { GoogleCalendarError } from "./calendar.error";
import { GoogleOAuth } from "./oauth.client";

const config = {
  clientId: "client-id",
  clientSecret: "client-secret",
  redirectUrl: "http://localhost:3000/integrations/google/callback",
};
const oauth = new GoogleOAuth(config);

const tokenResponse = {
  refresh_token: "1//refresh",
  access_token: "ya29.access",
  expiry_date: Date.UTC(2026, 10, 20, 1),
  scope: GOOGLE_OAUTH.SCOPES.join(" "),
  id_token: "id-token",
  token_type: "Bearer",
};

const payload: TokenPayload = {
  iss: "https://accounts.google.com",
  aud: config.clientId,
  sub: "1234567890",
  email: "me@gmail.com",
  email_verified: true,
  iat: 0,
  exp: 0,
};

const respondWithTokens = (tokens: object) =>
  vi
    .spyOn(OAuth2Client.prototype, "getToken")
    .mockImplementation(async () => ({ tokens, res: null }));

const respondWithPayload = (body: TokenPayload) =>
  vi
    .spyOn(OAuth2Client.prototype, "verifyIdToken")
    .mockImplementation(async () => new LoginTicket("envelope", body));

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("GoogleOAuth", () => {
  it("builds a consent url for offline calendar access with pkce", async () => {
    const { codeVerifier, codeChallenge } = await oauth.createVerifier();
    const url = new URL(oauth.authUrl("state-1", codeChallenge));
    expect(codeVerifier).not.toBe(codeChallenge);
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      client_id: config.clientId,
      redirect_uri: config.redirectUrl,
      response_type: "code",
      access_type: "offline",
      prompt: "consent",
      include_granted_scopes: "false",
      scope: GOOGLE_OAUTH.SCOPES.join(" "),
      state: "state-1",
      code_challenge: codeChallenge,
      code_challenge_method: "S256",
    });
  });

  it("exchanges a code for tokens with the code verifier", async () => {
    const getToken = respondWithTokens(tokenResponse);
    await expect(oauth.exchange("code-1", "verifier-1")).resolves.toEqual({
      refreshToken: "1//refresh",
      accessToken: "ya29.access",
      accessTokenExpiresAt: new Date(tokenResponse.expiry_date),
      scope: tokenResponse.scope,
      idToken: "id-token",
    });
    expect(getToken).toHaveBeenCalledWith({ code: "code-1", codeVerifier: "verifier-1" });
  });

  it("rejects tokens without a refresh token", async () => {
    respondWithTokens({ ...tokenResponse, refresh_token: undefined });
    await expect(oauth.exchange("code-1", "verifier-1")).rejects.toThrow();
  });

  it("maps a rejected code to unauthorized", async () => {
    vi.spyOn(OAuth2Client.prototype, "getToken").mockImplementation(async () => {
      throw { response: { status: 400, data: { error: "invalid_grant" } } };
    });
    await expect(oauth.exchange("code-1", "verifier-1")).rejects.toEqual(
      expect.objectContaining({ reason: GoogleCalendarErrorReason.UNAUTHORIZED }),
    );
  });

  it("identifies the account from a verified id token", async () => {
    const verifyIdToken = respondWithPayload(payload);
    await expect(oauth.identify("id-token")).resolves.toEqual({
      googleAccountId: "1234567890",
      email: "me@gmail.com",
    });
    expect(verifyIdToken).toHaveBeenCalledWith({
      idToken: "id-token",
      audience: config.clientId,
    });
  });

  it("rejects an id token with an unverified email", async () => {
    respondWithPayload({ ...payload, email_verified: false });
    await expect(oauth.identify("id-token")).rejects.toThrow();
  });

  it("requires every calendar scope", () => {
    expect(oauth.hasCalendarScopes(GOOGLE_OAUTH.SCOPES.join(" "))).toBe(true);
    expect(oauth.hasCalendarScopes(`openid email ${GOOGLE_OAUTH.CALENDAR_SCOPES[0]}`)).toBe(false);
    expect(oauth.hasCalendarScopes("openid email")).toBe(false);
  });

  it("keeps an unexpired access token", async () => {
    const expiresAt = new Date(Date.now() + 3_600_000);
    const authorized = await oauth.authorize({
      refreshToken: "1//refresh",
      accessToken: "ya29.access",
      accessTokenExpiresAt: expiresAt,
    });
    expect(authorized).toMatchObject({
      accessToken: "ya29.access",
      accessTokenExpiresAt: expiresAt,
    });
    expect(authorized.client.credentials.refresh_token).toBe("1//refresh");
  });

  it("returns the access token the client refreshed", async () => {
    const expiresAt = Date.now() + 3_600_000;
    const getAccessToken = vi
      .spyOn(OAuth2Client.prototype, "getAccessToken")
      .mockImplementation(async function (this: OAuth2Client) {
        this.credentials = {
          ...this.credentials,
          access_token: "ya29.fresh",
          expiry_date: expiresAt,
        };
        return { token: "ya29.fresh" };
      });
    const authorized = await oauth.authorize({
      refreshToken: "1//refresh",
      accessToken: "ya29.stale",
      accessTokenExpiresAt: new Date(Date.now() - 1000),
    });
    expect(getAccessToken).toHaveBeenCalledOnce();
    expect(authorized).toMatchObject({
      accessToken: "ya29.fresh",
      accessTokenExpiresAt: new Date(expiresAt),
    });
  });

  it("maps a dead refresh token to unauthorized", async () => {
    vi.spyOn(OAuth2Client.prototype, "getAccessToken").mockImplementation(async () => {
      throw { response: { status: 400, data: { error: "invalid_grant" } } };
    });
    await expect(
      oauth.authorize({
        refreshToken: "1//revoked",
        accessToken: "ya29.stale",
        accessTokenExpiresAt: new Date(Date.now() - 1000),
      }),
    ).rejects.toEqual(expect.objectContaining({ reason: GoogleCalendarErrorReason.UNAUTHORIZED }));
  });

  it("maps a failed revoke to a google calendar error", async () => {
    vi.spyOn(OAuth2Client.prototype, "revokeToken").mockImplementation(async () => {
      throw { response: { status: 400, data: { error: "invalid_token" } } };
    });
    await expect(oauth.revoke("1//refresh")).rejects.toBeInstanceOf(GoogleCalendarError);
  });
});
