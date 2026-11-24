import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";

export type EmailData = Record<string, Record<string, string>>;

export type MailerConfig = {
  from: string;
  region: string;
};

export type Email<T extends EmailData, K extends keyof T> = {
  to: string;
  subject: string;
  data: T[K];
};

export function createMailer<T extends EmailData>(
  config: MailerConfig,
  templates: Record<keyof T, string>,
) {
  const client = new SESv2Client({ region: config.region });

  return {
    async send<K extends keyof T & string>(template: K, { to, subject, data }: Email<T, K>) {
      const { MessageId } = await client.send(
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
      return MessageId;
    },
  };
}

export type Mailer<T extends EmailData> = ReturnType<typeof createMailer<T>>;
