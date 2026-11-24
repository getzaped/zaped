export enum EmailProvider {
  LOG = "log",
  SES = "ses",
}

export enum TemplateFormat {
  HTML = "html",
  TEXT = "txt",
}

export const EMAIL_CHARSET = "UTF-8";

export const LAYOUT_SLOTS = {
  SUBJECT: "subject",
  CONTENT: "content",
} as const;

export const EMAIL_ERRORS = {
  MISSING_TEMPLATE: (file: string) => `Email template file "${file}" was not found`,
  MISSING_VARIABLE: (file: string, key: string) =>
    `Email template "${file}" uses {{${key}}} but no value was given`,
} as const;
