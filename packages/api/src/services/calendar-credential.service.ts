import type { OAuth2Client } from "google-auth-library";

import type { GoogleCredentials, GoogleOAuth } from "../integrations/google/oauth.client";
import type { TokenCipher } from "../integrations/token.cipher";
import type { CalendarConnectionRepository } from "../repositories/calendar-connection.repository";

export type ConnectionCredentials = {
  id: string;
  refreshToken: string;
  accessToken: string;
  accessTokenExpiresAt: Date;
};

export class CalendarCredentialService {
  constructor(
    private readonly connections: CalendarConnectionRepository,
    private readonly oauth: GoogleOAuth,
    private readonly cipher: TokenCipher,
  ) {}

  seal(credentials: GoogleCredentials): GoogleCredentials {
    return {
      refreshToken: this.cipher.seal(credentials.refreshToken),
      accessToken: this.cipher.seal(credentials.accessToken),
      accessTokenExpiresAt: credentials.accessTokenExpiresAt,
    };
  }

  async revoke(connection: { refreshToken: string }) {
    await this.oauth.revoke(this.cipher.open(connection.refreshToken));
  }

  async clientFor(connection: ConnectionCredentials): Promise<OAuth2Client> {
    const accessToken = this.cipher.open(connection.accessToken);
    const authorized = await this.oauth.authorize({
      refreshToken: this.cipher.open(connection.refreshToken),
      accessToken,
      accessTokenExpiresAt: connection.accessTokenExpiresAt,
    });
    if (authorized.accessToken !== accessToken) {
      await this.connections.saveAccessToken(
        connection.id,
        this.cipher.seal(authorized.accessToken),
        authorized.accessTokenExpiresAt,
      );
    }
    return authorized.client;
  }
}
