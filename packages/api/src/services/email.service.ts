import { EmailTransportKind, PASSWORD_RESET_EMAIL } from "../constants/email";
import type { EmailTransport } from "../integrations/email/email.transport";
import { LogEmailTransport } from "../integrations/email/log.transport";
import { SesEmailTransport } from "../integrations/email/ses.transport";

export type EmailConfig =
  | { transport: EmailTransportKind.LOG }
  | { transport: EmailTransportKind.SES; from: string; region?: string };

export type PasswordResetEmail = {
  to: string;
  name: string;
  url: string;
};

const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

export function createEmailTransport(config: EmailConfig): EmailTransport {
  if (config.transport === EmailTransportKind.SES) {
    return new SesEmailTransport({ from: config.from, region: config.region });
  }
  return new LogEmailTransport();
}

export class EmailService {
  constructor(private readonly transport: EmailTransport) {}

  async sendPasswordReset({ to, name, url }: PasswordResetEmail) {
    const copy = PASSWORD_RESET_EMAIL;
    const text = [copy.GREETING(name), copy.BODY, url, copy.IGNORE, copy.SIGN_OFF].join("\n\n");
    const safeUrl = escapeHtml(url);
    const html = `<!doctype html>
<html>
  <body style="margin:0;padding:32px 16px;background:#f7f7f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#171717">
    <div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:16px;padding:32px">
      <p style="margin:0 0 24px;font-size:16px;font-weight:600">zaped</p>
      <p style="margin:0 0 12px;font-size:15px;line-height:1.5">${escapeHtml(copy.GREETING(name))}</p>
      <p style="margin:0 0 24px;font-size:15px;line-height:1.5">${escapeHtml(copy.BODY)}</p>
      <a href="${safeUrl}" style="display:inline-block;background:#171717;color:#ffffff;text-decoration:none;font-size:14px;font-weight:500;padding:10px 18px;border-radius:10px">${escapeHtml(copy.ACTION)}</a>
      <p style="margin:24px 0 4px;font-size:13px;line-height:1.5;color:#5c5c5c">${escapeHtml(copy.FALLBACK)}</p>
      <p style="margin:0 0 24px;font-size:13px;line-height:1.5;word-break:break-all"><a href="${safeUrl}" style="color:#171717">${safeUrl}</a></p>
      <p style="margin:0;font-size:13px;line-height:1.5;color:#5c5c5c">${escapeHtml(copy.IGNORE)}</p>
    </div>
  </body>
</html>`;

    await this.transport.send({ to, subject: copy.SUBJECT, text, html });
  }
}
