import type { EmailTemplate } from "./constants";

export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

export interface EmailSender {
  send(message: EmailMessage): Promise<void>;
}

export type TemplateVariables = {
  [EmailTemplate.PASSWORD_RESET]: { name: string; url: string };
};
