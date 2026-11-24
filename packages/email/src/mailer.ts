import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";

import { EmailProvider } from "./constants";

export type EmailData = Record<string, Record<string, string>>;

export type MailerConfig =
  | { provider: EmailProvider.LOG }
  | { provider: EmailProvider.SES; from: string; region?: string };

export type Email<T extends EmailData, K extends keyof T> = {
  to: string;
  subject: string;
  data: T[K];
};

export function createMailer<T extends EmailData>(
  config: MailerConfig,
  templates: Record<keyof T, string>,
) {
  const client =
    config.provider === EmailProvider.SES ? new SESv2Client({ region: config.region }) : null;

  return {
    async send<K extends keyof T & string>(template: K, { to, subject, data }: Email<T, K>) {
      if (config.provider === EmailProvider.LOG || !client) {
        console.log(
          `[email] ${template} to=${to} subject="${subject}" data=${JSON.stringify(data)}`,
        );
        return;
      }
      await client.send(
        new SendEmailCommand({
          FromEmailAddress: config.from,
          Destination: { ToAddresses: [to] },
          Content: {
            Template: {
              TemplateContent: { Subject: subject, Html: templates[template] },
              TemplateData: JSON.stringify(data),
            },
          },
        }),
      );
    },
  };
}

export type Mailer<T extends EmailData> = ReturnType<typeof createMailer<T>>;
