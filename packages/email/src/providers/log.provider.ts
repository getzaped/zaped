import type { EmailMessage, EmailSender } from "../types";

export class LogEmailSender implements EmailSender {
  async send(message: EmailMessage) {
    console.log(`[email] to=${message.to} subject="${message.subject}"\n${message.text}`);
  }
}
