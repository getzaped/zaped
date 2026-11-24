import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { EMAIL_TEMPLATES_DIR } from "../constants/server";

export enum Email {
  PASSWORD_RESET = "password-reset",
}

export type Emails = {
  [Email.PASSWORD_RESET]: { name: string; url: string };
};

export const EMAIL_LOG = {
  SENT: "email_sent",
  FAILED: "email_failed",
} as const;

export const EMAIL_SUBJECTS: Record<Email, string> = {
  [Email.PASSWORD_RESET]: "Reset your zaped password",
};

const read = (email: Email) =>
  readFileSync(join(resolve(EMAIL_TEMPLATES_DIR), `${email}.html`), "utf8");

export const loadEmailTemplates = (): Record<Email, string> => ({
  [Email.PASSWORD_RESET]: read(Email.PASSWORD_RESET),
});
