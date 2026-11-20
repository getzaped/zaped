import { describe, expect, it } from "vitest";

import { emailFromIdToken } from "./id-token";

const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");

const tokenWith = (payload: unknown) => `${encode({ alg: "RS256" })}.${encode(payload)}.signature`;

describe("emailFromIdToken", () => {
  it("reads the email from the token payload", () => {
    expect(emailFromIdToken(tokenWith({ sub: "1", email: "work@company.com" }))).toBe(
      "work@company.com",
    );
  });

  it("returns null without a token", () => {
    expect(emailFromIdToken(null)).toBeNull();
    expect(emailFromIdToken(undefined)).toBeNull();
    expect(emailFromIdToken("")).toBeNull();
  });

  it("returns null for a malformed token or a payload without an email", () => {
    expect(emailFromIdToken("not-a-token")).toBeNull();
    expect(emailFromIdToken("a.%%%.c")).toBeNull();
    expect(emailFromIdToken(tokenWith({ sub: "1" }))).toBeNull();
    expect(emailFromIdToken(tokenWith({ email: "not-an-email" }))).toBeNull();
  });
});
