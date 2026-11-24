import { describe, expect, it } from "vitest";

import { EmailTemplate } from "./constants";
import { escapeHtml, fill, renderTemplate } from "./render";

describe("fill", () => {
  it("escapes {{double}} placeholders and leaves {{{triple}}} raw", () => {
    const out = fill(
      "t",
      "<p>{{name}}</p>{{{block}}}",
      { name: "<b>Ada</b>", block: "<i>ok</i>" },
      escapeHtml,
    );
    expect(out).toBe("<p>&lt;b&gt;Ada&lt;/b&gt;</p><i>ok</i>");
  });

  it("throws when a placeholder has no value", () => {
    expect(() => fill("t", "{{missing}}", {}, escapeHtml)).toThrow(
      'Email template "t" uses {{missing}}',
    );
  });
});

describe("renderTemplate", () => {
  const variables = {
    name: "Ada & co",
    url: "https://api.example.com/reset/abc?callbackURL=https%3A%2F%2Fapp.example.com&x=1",
  };

  it("wraps every template in the layout", () => {
    const { html } = renderTemplate(EmailTemplate.PASSWORD_RESET, "Subject <1>", variables);
    expect(html).toMatch(/^<!doctype html>/);
    expect(html).toContain("<title>Subject &lt;1&gt;</title>");
    expect(html).toContain("Hi Ada &amp; co,");
  });

  it("escapes the link in HTML and keeps it raw in text", () => {
    const { html, text } = renderTemplate(EmailTemplate.PASSWORD_RESET, "s", variables);
    expect(html).toContain(
      'href="https://api.example.com/reset/abc?callbackURL=https%3A%2F%2Fapp.example.com&amp;x=1"',
    );
    expect(text).toContain(variables.url);
    expect(text).not.toContain("{{");
    expect(html).not.toContain("{{");
  });
});
