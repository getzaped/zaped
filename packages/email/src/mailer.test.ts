import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createMailer } from "./mailer";

type TestEmails = { welcome: { name: string } };

const config = { from: "zaped <no-reply@example.com>", region: "ap-south-1" };
const templates = { welcome: "<p>Hi {{name}}</p>" };
const email = { to: "ada@example.com", subject: "Welcome, {{name}}", data: { name: "Ada" } };

afterEach(() => {
  vi.restoreAllMocks();
});

describe("createMailer", () => {
  it("sends the template and data for SES to render and returns the message id", async () => {
    const send = vi
      .spyOn(SESv2Client.prototype, "send")
      .mockResolvedValue({ MessageId: "m-1" } as never);

    const messageId = await createMailer<TestEmails>(config, templates).send("welcome", email);

    expect(messageId).toBe("m-1");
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
    await expect(
      createMailer<TestEmails>(config, templates).send("welcome", email),
    ).rejects.toThrow("throttled");
  });
});
