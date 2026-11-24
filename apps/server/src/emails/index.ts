import { defineTemplate, defineTemplates } from "@zaped/email";

export enum Email {
  PASSWORD_RESET = "password-reset",
}

export const EMAIL_LAYOUT = "layout";

export const EMAILS = defineTemplates({
  [Email.PASSWORD_RESET]: defineTemplate<{ name: string; url: string }>({
    subject: "Reset your zaped password",
  }),
});
