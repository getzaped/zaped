export enum EmailTransportKind {
  LOG = "log",
  SES = "ses",
}

export const PASSWORD_RESET_EMAIL = {
  SUBJECT: "Reset your zaped password",
  GREETING: (name: string) => `Hi ${name},`,
  BODY: "Someone asked to reset the password for your zaped account. Use the button below to choose a new one. The link expires in an hour.",
  ACTION: "Reset password",
  FALLBACK: "If the button doesn't work, paste this link into your browser:",
  IGNORE: "If you didn't ask for this, you can ignore this email. Your password won't change.",
  SIGN_OFF: "— zaped",
} as const;

export const EMAIL_CHARSET = "UTF-8";
