import type { EmailMessage, EmailTransport } from "./email.transport";

export class LogEmailTransport implements EmailTransport {
  async send(message: EmailMessage) {
    console.log(`[email] to=${message.to} subject="${message.subject}"\n${message.text}`);
  }
}
