import { EmailProvider } from "../constants";
import type { EmailSender } from "../types";
import { LogEmailSender } from "./log.sender";
import { SesEmailSender, type SesEmailConfig } from "./ses.sender";

export type SenderConfig =
  | { provider: EmailProvider.LOG }
  | ({ provider: EmailProvider.SES } & SesEmailConfig);

export function createSender(config: SenderConfig): EmailSender {
  switch (config.provider) {
    case EmailProvider.SES:
      return new SesEmailSender(config);
    case EmailProvider.LOG:
      return new LogEmailSender();
  }
}

export { LogEmailSender, SesEmailSender, type SesEmailConfig };
