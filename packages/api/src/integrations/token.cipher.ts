import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

import { TOKEN_CIPHER, TOKEN_CIPHER_ERRORS } from "../constants/security";

const encode = (bytes: Buffer) => bytes.toString(TOKEN_CIPHER.ENCODING);
const decode = (text: string) => Buffer.from(text, TOKEN_CIPHER.ENCODING);

export class TokenCipher {
  private readonly key: Buffer;

  constructor(key: string) {
    this.key = Buffer.from(key, "base64");
    if (this.key.length !== TOKEN_CIPHER.KEY_BYTES)
      throw new Error(TOKEN_CIPHER_ERRORS.INVALID_KEY);
  }

  seal(plain: string) {
    const iv = randomBytes(TOKEN_CIPHER.IV_BYTES);
    const cipher = createCipheriv(TOKEN_CIPHER.ALGORITHM, this.key, iv);
    const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
    return [TOKEN_CIPHER.VERSION, encode(iv), encode(cipher.getAuthTag()), encode(data)].join(".");
  }

  open(sealed: string) {
    const parts = sealed.split(".");
    const [version, iv, tag, data] = parts;
    if (
      parts.length !== 4 ||
      version !== TOKEN_CIPHER.VERSION ||
      iv === undefined ||
      tag === undefined ||
      data === undefined
    ) {
      throw new Error(TOKEN_CIPHER_ERRORS.UNRECOGNISED);
    }
    const decipher = createDecipheriv(TOKEN_CIPHER.ALGORITHM, this.key, decode(iv));
    decipher.setAuthTag(decode(tag));
    return Buffer.concat([decipher.update(decode(data)), decipher.final()]).toString("utf8");
  }
}
