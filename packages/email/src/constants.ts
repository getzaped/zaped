export enum EmailProvider {
  LOG = "log",
  SES = "ses",
}

export enum EmailTemplate {
  PASSWORD_RESET = "password-reset",
}

export const EMAIL_SUBJECTS: Record<EmailTemplate, string> = {
  [EmailTemplate.PASSWORD_RESET]: "Reset your zaped password",
};

export const EMAIL_LAYOUT = "layout";
export const EMAIL_CHARSET = "UTF-8";
export const TEMPLATE_PACKAGE_PATH = "@zaped/email/templates";

export const EMAIL_ERRORS = {
  MISSING_VARIABLE: (template: string, key: string) =>
    `Email template "${template}" uses {{${key}}} but no value was given`,
} as const;
