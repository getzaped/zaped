import { EMAIL_SUBJECTS, EmailProvider, type EmailTemplate } from "./constants";
import { LogEmailSender } from "./providers/log.provider";
import { SesEmailSender, type SesEmailConfig } from "./providers/ses.provider";
import { renderTemplate } from "./render";
import type { EmailSender, TemplateVariables } from "./types";

export type MailerConfig =
  | { provider: EmailProvider.LOG }
  | ({ provider: EmailProvider.SES } & SesEmailConfig);

export function createSender(config: MailerConfig): EmailSender {
  switch (config.provider) {
    case EmailProvider.SES:
      return new SesEmailSender(config);
    case EmailProvider.LOG:
      return new LogEmailSender();
  }
}

export class Mailer {
  constructor(private readonly sender: EmailSender) {}

  async send<T extends EmailTemplate>(template: T, to: string, variables: TemplateVariables[T]) {
    const subject = EMAIL_SUBJECTS[template];
    const { html, text } = renderTemplate(template, subject, variables);
    await this.sender.send({ to, subject, text, html });
  }
}

export const createMailer = (config: MailerConfig) => new Mailer(createSender(config));
