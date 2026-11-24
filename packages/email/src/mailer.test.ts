import { describe, expect, it } from "vitest";

import { Mailer, createMailer } from "./mailer";
import { createMemorySource } from "./source";
import { defineTemplate, defineTemplates } from "./templates";
import type { EmailMessage, EmailSender } from "./types";

const templates = defineTemplates({
  welcome: defineTemplate<{ name: string }>({ subject: (v) => `Welcome, ${v.name}` }),
  reset: defineTemplate<{ url: string }>({ subject: "Reset your password" }),
});

const source = createMemorySource({
  "layout.html": "<main>{{{content}}}</main>",
  "welcome.html": "<p>Hi {{name}}</p>",
  "welcome.txt": "Hi {{name}}",
  "reset.html": '<a href="{{url}}">Reset</a>',
  "reset.txt": "Reset: {{url}}",
});

const capture = () => {
  const sent: EmailMessage[] = [];
  const sender: EmailSender = { send: async (message) => void sent.push(message) };
  return { sent, sender };
};

describe("Mailer.send", () => {
  it("renders the named template and hands one message to the sender", async () => {
    const { sent, sender } = capture();
    const mailer = createMailer({ sender, templates, source, layout: "layout" });

    await mailer.send("reset", "ada@example.com", { url: "https://x.test/r" });

    expect(sent).toEqual([
      {
        to: "ada@example.com",
        subject: "Reset your password",
        html: '<main><a href="https://x.test/r">Reset</a></main>',
        text: "Reset: https://x.test/r",
      },
    ]);
  });

  it("builds the subject from the variables when it is a function", async () => {
    const { sent, sender } = capture();
    await createMailer({ sender, templates, source }).send("welcome", "a@example.com", {
      name: "Ada",
    });
    expect(sent[0]?.subject).toBe("Welcome, Ada");
  });

  it("rejects when the sender fails", async () => {
    const mailer = createMailer({
      sender: { send: () => Promise.reject(new Error("throttled")) },
      templates,
      source,
    });
    await expect(mailer.send("reset", "a@example.com", { url: "u" })).rejects.toThrow("throttled");
  });
});

describe("Mailer.verify", () => {
  it("fails at creation when a registered template has no file", () => {
    const partial = createMemorySource({ "welcome.html": "", "welcome.txt": "", "reset.html": "" });
    expect(() => createMailer({ sender: capture().sender, templates, source: partial })).toThrow(
      'Email template file "reset.txt" was not found',
    );
  });

  it("fails when the layout is missing", () => {
    const mailer = new Mailer({ sender: capture().sender, templates, source, layout: "missing" });
    expect(() => mailer.verify()).toThrow('Email template file "missing.html" was not found');
  });
});
