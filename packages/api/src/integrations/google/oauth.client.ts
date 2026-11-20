import { CodeChallengeMethod, OAuth2Client } from "google-auth-library";
import z from "zod";

import { GOOGLE_OAUTH, GOOGLE_OAUTH_ERRORS } from "../../constants/calendar";
import { toGoogleCalendarError } from "./calendar.error";

export type GoogleOAuthConfig = {
  clientId: string;
  clientSecret: string;
  redirectUrl: string;
};

export type GoogleCodeVerifier = {
  codeVerifier: string;
  codeChallenge: string;
};

export type GoogleCredentials = {
  refreshToken: string;
  accessToken: string;
  accessTokenExpiresAt: Date;
};

export type GoogleTokens = GoogleCredentials & {
  scope: string;
  idToken: string;
};

export type AuthorizedGoogleClient = {
  client: OAuth2Client;
  accessToken: string;
  accessTokenExpiresAt: Date;
};

export type GoogleIdentity = {
  googleAccountId: string;
  email: string;
};

const googleTokens = z
  .object({
    refresh_token: z.string().min(1),
    access_token: z.string().min(1),
    expiry_date: z.number(),
    scope: z.string(),
    id_token: z.string().min(1),
  })
  .transform((tokens): GoogleTokens => ({
    refreshToken: tokens.refresh_token,
    accessToken: tokens.access_token,
    accessTokenExpiresAt: new Date(tokens.expiry_date),
    scope: tokens.scope,
    idToken: tokens.id_token,
  }));

const googleIdentity = z
  .object({
    sub: z.string().min(1),
    email: z.email(),
    email_verified: z.literal(true),
  })
  .transform((payload): GoogleIdentity => ({ googleAccountId: payload.sub, email: payload.email }));

const currentAccessToken = z
  .object({ access_token: z.string().min(1), expiry_date: z.number() })
  .transform((credentials) => ({
    accessToken: credentials.access_token,
    accessTokenExpiresAt: new Date(credentials.expiry_date),
  }));

const rethrow = (error: unknown): never => {
  throw toGoogleCalendarError(error);
};

export class GoogleOAuth {
  private readonly oauth: OAuth2Client;

  constructor(private readonly config: GoogleOAuthConfig) {
    this.oauth = this.newClient();
  }

  private newClient() {
    return new OAuth2Client({
      clientId: this.config.clientId,
      clientSecret: this.config.clientSecret,
      redirectUri: this.config.redirectUrl,
    });
  }

  async createVerifier(): Promise<GoogleCodeVerifier> {
    const { codeVerifier, codeChallenge } = await this.oauth.generateCodeVerifierAsync();
    if (!codeChallenge) throw new Error(GOOGLE_OAUTH_ERRORS.NO_CODE_CHALLENGE);
    return { codeVerifier, codeChallenge };
  }

  authUrl(state: string, codeChallenge: string) {
    return this.oauth.generateAuthUrl({
      access_type: "offline",
      prompt: "consent",
      scope: [...GOOGLE_OAUTH.SCOPES],
      include_granted_scopes: false,
      state,
      code_challenge: codeChallenge,
      code_challenge_method: CodeChallengeMethod.S256,
    });
  }

  async exchange(code: string, codeVerifier: string): Promise<GoogleTokens> {
    const { tokens } = await this.oauth.getToken({ code, codeVerifier }).catch(rethrow);
    return googleTokens.parse(tokens);
  }

  async identify(idToken: string): Promise<GoogleIdentity> {
    const ticket = await this.oauth.verifyIdToken({ idToken, audience: this.config.clientId });
    return googleIdentity.parse(ticket.getPayload());
  }

  hasCalendarScopes(scope: string) {
    const granted = new Set(scope.split(" "));
    return GOOGLE_OAUTH.CALENDAR_SCOPES.every((required) => granted.has(required));
  }

  async authorize(credentials: GoogleCredentials): Promise<AuthorizedGoogleClient> {
    const client = this.newClient();
    client.setCredentials({
      refresh_token: credentials.refreshToken,
      access_token: credentials.accessToken,
      expiry_date: credentials.accessTokenExpiresAt.getTime(),
    });
    await client.getAccessToken().catch(rethrow);
    return { client, ...currentAccessToken.parse(client.credentials) };
  }

  async revoke(token: string) {
    await this.oauth.revokeToken(token).catch(rethrow);
  }
}
