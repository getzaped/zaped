import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";

import { EMAIL_CHARSET } from "../constants";
import type { EmailMessage, EmailSender } from "../types";

export type SesEmailConfig = {
  from: string;
  region?: string;
};

export class SesEmailSender implements EmailSender {
  private readonly client: SESv2Client;

  constructor(
    private readonly config: SesEmailConfig,
    client?: SESv2Client,
  ) {
    this.client = client ?? new SESv2Client({ region: config.region });
  }

  async send(message: EmailMessage) {
    await this.client.send(
      new SendEmailCommand({
        FromEmailAddress: this.config.from,
        Destination: { ToAddresses: [message.to] },
        Content: {
          Simple: {
            Subject: { Data: message.subject, Charset: EMAIL_CHARSET },
            Body: {
              Text: { Data: message.text, Charset: EMAIL_CHARSET },
              Html: { Data: message.html, Charset: EMAIL_CHARSET },
            },
          },
        },
      }),
    );
  }
}
