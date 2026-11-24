import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EmailProvider } from "./constants";
import { createMailer } from "./mailer";

type TestEmails = { welcome: { name: string } };

const templates = { welcome: "<p>Hi {{name}}</p>" };
const email = { to: "ada@example.com", subject: "Welcome, {{name}}", data: { name: "Ada" } };

afterEach(() => {
  vi.restoreAllMocks();
});

describe("createMailer with SES", () => {
  it("sends the template and data for SES to render", async () => {
    const send = vi.spyOn(SESv2Client.prototype, "send").mockResolvedValue({} as never);
    const mailer = createMailer<TestEmails>(
      { provider: EmailProvider.SES, from: "zaped <no-reply@example.com>", region: "ap-south-1" },
      templates,
    );

    await mailer.send("welcome", email);

    const command = send.mock.calls[0]?.[0];
    expect(command).toBeInstanceOf(SendEmailCommand);
    expect((command as SendEmailCommand).input).toEqual({
      FromEmailAddress: "zaped <no-reply@example.com>",
      Destination: { ToAddresses: ["ada@example.com"] },
      Content: {
        Template: {
          TemplateContent: { Subject: "Welcome, {{name}}", Html: "<p>Hi {{name}}</p>" },
          TemplateData: '{"name":"Ada"}',
        },
      },
    });
  });

  it("rejects when SES fails", async () => {
    vi.spyOn(SESv2Client.prototype, "send").mockRejectedValue(new Error("throttled"));
    const mailer = createMailer<TestEmails>(
      { provider: EmailProvider.SES, from: "a@example.com" },
      templates,
    );
    await expect(mailer.send("welcome", email)).rejects.toThrow("throttled");
  });
});

describe("createMailer with log", () => {
  it("prints the email instead of sending it", async () => {
    const send = vi.spyOn(SESv2Client.prototype, "send");
    const print = vi.spyOn(console, "log").mockImplementation(() => {});

    await createMailer<TestEmails>({ provider: EmailProvider.LOG }, templates).send(
      "welcome",
      email,
    );

    expect(send).not.toHaveBeenCalled();
    expect(print).toHaveBeenCalledWith(
      '[email] welcome to=ada@example.com subject="Welcome, {{name}}" data={"name":"Ada"}',
    );
  });
});
