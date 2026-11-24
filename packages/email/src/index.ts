export { EmailProvider } from "./constants";
export { Mailer, createMailer, type MailerOptions } from "./mailer";
export { createFileSource, createMemorySource, type FileSourceOptions } from "./source";
export { defineTemplate, defineTemplates } from "./templates";
export {
  LogEmailSender,
  SesEmailSender,
  createSender,
  type SenderConfig,
  type SesEmailConfig,
} from "./providers";
export type {
  EmailMessage,
  EmailSender,
  TemplateDefinition,
  TemplateRegistry,
  TemplateSource,
  TemplateVariables,
} from "./types";
