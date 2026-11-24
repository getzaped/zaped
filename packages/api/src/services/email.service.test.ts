import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";
import { describe, expect, it, vi } from "vitest";

import { EmailTransportKind, PASSWORD_RESET_EMAIL } from "../constants/email";
import type { EmailMessage, EmailTransport } from "../integrations/email/email.transport";
import { LogEmailTransport } from "../integrations/email/log.transport";
import { SesEmailTransport } from "../integrations/email/ses.transport";
import { EmailService, createEmailTransport } from "./email.service";

const reset = {
  to: "ada@example.com",
  name: "Ada <script>",
  url: "https://api.example.com/api/auth/reset-password/abc?callbackURL=https%3A%2F%2Fapp.example.com%2Freset-password&x=1",
};

const capture = () => {
  const sent: EmailMessage[] = [];
  const transport: EmailTransport = { send: async (message) => void sent.push(message) };
  return { sent, service: new EmailService(transport) };
};

describe("EmailService.sendPasswordReset", () => {
  it("sends one message to the user with the reset subject", async () => {
    const { sent, service } = capture();
    await service.sendPasswordReset(reset);
    expect(sent).toHaveLength(1);
    expect(sent[0]?.to).toBe(reset.to);
    expect(sent[0]?.subject).toBe(PASSWORD_RESET_EMAIL.SUBJECT);
  });

  it("puts the raw link in the text body", async () => {
    const { sent, service } = capture();
    await service.sendPasswordReset(reset);
    expect(sent[0]?.text).toContain(reset.url);
  });

  it("escapes the name and link in the HTML body", async () => {
    const { sent, service } = capture();
    await service.sendPasswordReset(reset);
    const html = sent[0]?.html ?? "";
    expect(html).not.toContain("<script>");
    expect(html).toContain("Ada &lt;script&gt;");
    expect(html).toContain(
      'href="https://api.example.com/api/auth/reset-password/abc?callbackURL=https%3A%2F%2Fapp.example.com%2Freset-password&amp;x=1"',
    );
  });

  it("rejects when the transport fails", async () => {
    const service = new EmailService({ send: () => Promise.reject(new Error("throttled")) });
    await expect(service.sendPasswordReset(reset)).rejects.toThrow("throttled");
  });
});

describe("SesEmailTransport", () => {
  it("sends a simple text and HTML email from the configured address", async () => {
    const client = new SESv2Client({ region: "ap-south-1" });
    const send = vi.spyOn(client, "send").mockResolvedValue({} as never);
    const transport = new SesEmailTransport({ from: "zaped <no-reply@example.com>" }, client);

    await transport.send({
      to: "ada@example.com",
      subject: "Hi",
      text: "plain",
      html: "<p>html</p>",
    });

    const command = send.mock.calls[0]?.[0];
    expect(command).toBeInstanceOf(SendEmailCommand);
    expect((command as SendEmailCommand).input).toEqual({
      FromEmailAddress: "zaped <no-reply@example.com>",
      Destination: { ToAddresses: ["ada@example.com"] },
      Content: {
        Simple: {
          Subject: { Data: "Hi", Charset: "UTF-8" },
          Body: {
            Text: { Data: "plain", Charset: "UTF-8" },
            Html: { Data: "<p>html</p>", Charset: "UTF-8" },
          },
        },
      },
    });
  });
});

describe("createEmailTransport", () => {
  it("logs by default and uses SES when configured", () => {
    expect(createEmailTransport({ transport: EmailTransportKind.LOG })).toBeInstanceOf(
      LogEmailTransport,
    );
    expect(
      createEmailTransport({
        transport: EmailTransportKind.SES,
        from: "a@example.com",
        region: "ap-south-1",
      }),
    ).toBeInstanceOf(SesEmailTransport);
  });
});
