import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";
import { describe, expect, it, vi } from "vitest";

import { SesEmailSender } from "./ses.provider";

describe("SesEmailSender", () => {
  it("sends a simple text and HTML email from the configured address", async () => {
    const client = new SESv2Client({ region: "ap-south-1" });
    const send = vi.spyOn(client, "send").mockResolvedValue({} as never);
    const sender = new SesEmailSender({ from: "zaped <no-reply@example.com>" }, client);

    await sender.send({ to: "ada@example.com", subject: "Hi", text: "plain", html: "<p>html</p>" });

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
