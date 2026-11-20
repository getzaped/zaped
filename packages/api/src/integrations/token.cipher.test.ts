import { randomBytes } from "node:crypto";

import { describe, expect, it } from "vitest";

import { TOKEN_CIPHER_ERRORS } from "../constants/security";
import { TokenCipher } from "./token.cipher";

const newKey = () => randomBytes(32).toString("base64");
const cipher = new TokenCipher(newKey());

describe("TokenCipher", () => {
  it("opens what it sealed", () => {
    expect(cipher.open(cipher.seal("1//refresh-token"))).toBe("1//refresh-token");
  });

  it("seals the same value differently each time", () => {
    expect(cipher.seal("token")).not.toBe(cipher.seal("token"));
  });

  it("does not keep the plain value in the sealed text", () => {
    expect(cipher.seal("1//refresh-token")).not.toContain("refresh-token");
  });

  it("rejects a value sealed with another key", () => {
    const sealed = new TokenCipher(newKey()).seal("token");
    expect(() => cipher.open(sealed)).toThrow();
  });

  it("rejects a tampered value", () => {
    const [version, iv, tag, data = ""] = cipher.seal("token").split(".");
    const flipped = Buffer.from(data, "base64url");
    flipped[0] = (flipped[0] ?? 0) ^ 1;
    const tampered = [version, iv, tag, flipped.toString("base64url")].join(".");
    expect(() => cipher.open(tampered)).toThrow();
  });

  it("rejects text that is not a sealed value", () => {
    expect(() => cipher.open("plain-token")).toThrow(TOKEN_CIPHER_ERRORS.UNRECOGNISED);
    expect(() => cipher.open(`v2.${cipher.seal("token").slice(3)}`)).toThrow(
      TOKEN_CIPHER_ERRORS.UNRECOGNISED,
    );
  });

  it("rejects a key of the wrong length", () => {
    expect(() => new TokenCipher(randomBytes(16).toString("base64"))).toThrow(
      TOKEN_CIPHER_ERRORS.INVALID_KEY,
    );
  });
});
