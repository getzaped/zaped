export const TOKEN_CIPHER = {
  ALGORITHM: "aes-256-gcm",
  VERSION: "v1",
  KEY_BYTES: 32,
  IV_BYTES: 12,
  ENCODING: "base64url",
} as const;

export const TOKEN_CIPHER_ERRORS = {
  INVALID_KEY: "The token key must be 32 bytes encoded as base64",
  UNRECOGNISED: "The sealed token is not in a recognised format",
} as const;
