import { describe, expect, it } from "vitest";

import { EMAIL_SUBJECTS, EmailProvider, EmailTemplate } from "./constants";
import { Mailer, createSender } from "./mailer";
import { LogEmailSender } from "./providers/log.provider";
import { SesEmailSender } from "./providers/ses.provider";
import type { EmailMessage } from "./types";

describe("Mailer", () => {
  it("renders the template and hands one message to the sender", async () => {
    const sent: EmailMessage[] = [];
    const mailer = new Mailer({ send: async (message) => void sent.push(message) });

    await mailer.send(EmailTemplate.PASSWORD_RESET, "ada@example.com", {
      name: "Ada",
      url: "https://example.com/r",
    });

    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({
      to: "ada@example.com",
      subject: EMAIL_SUBJECTS[EmailTemplate.PASSWORD_RESET],
    });
    expect(sent[0]?.text).toContain("https://example.com/r");
  });

  it("rejects when the sender fails", async () => {
    const mailer = new Mailer({ send: () => Promise.reject(new Error("throttled")) });
    await expect(
      mailer.send(EmailTemplate.PASSWORD_RESET, "a@example.com", { name: "A", url: "u" }),
    ).rejects.toThrow("throttled");
  });
});

describe("createSender", () => {
  it("picks the sender for the configured provider", () => {
    expect(createSender({ provider: EmailProvider.LOG })).toBeInstanceOf(LogEmailSender);
    expect(
      createSender({ provider: EmailProvider.SES, from: "a@example.com", region: "ap-south-1" }),
    ).toBeInstanceOf(SesEmailSender);
  });
});
