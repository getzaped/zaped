export const SERVER = {
  PORT: 3000,
  SHUTDOWN_TIMEOUT_MS: 10_000,
} as const;

export const API_SPEC = {
  TITLE: "Zaped API",
  VERSION: "1.0.0",
  BEARER_SCHEME: "bearerAuth",
  BEARER_CHALLENGE: "Bearer",
} as const;

export const EMAIL_TEMPLATES_DIR = "src/emails/templates";
