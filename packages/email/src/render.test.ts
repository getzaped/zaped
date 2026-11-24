import { describe, expect, it } from "vitest";

import { createRenderer, escapeHtml, fill } from "./render";
import { createMemorySource } from "./source";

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
    expect(() => fill("t.html", "{{missing}}", {}, escapeHtml)).toThrow(
      'Email template "t.html" uses {{missing}}',
    );
  });
});

describe("createRenderer", () => {
  const source = createMemorySource({
    "layout.html": "<title>{{subject}}</title><main>{{{content}}}</main>",
    "hello.html": '<a href="{{url}}">Hi {{name}}</a>',
    "hello.txt": "Hi {{name}}: {{url}}",
  });
  const variables = { name: "Ada & co", url: "https://x.test/?a=1&b=2" };

  it("wraps the HTML body in the layout and escapes values", () => {
    const { html } = createRenderer({ source, layout: "layout" }).render(
      "hello",
      "Hi <you>",
      variables,
    );
    expect(html).toBe(
      '<title>Hi &lt;you&gt;</title><main><a href="https://x.test/?a=1&amp;b=2">Hi Ada &amp; co</a></main>',
    );
  });

  it("keeps the text body unescaped", () => {
    const { text } = createRenderer({ source }).render("hello", "s", variables);
    expect(text).toBe("Hi Ada & co: https://x.test/?a=1&b=2");
  });

  it("renders the bare body when there is no layout", () => {
    const { html } = createRenderer({ source }).render("hello", "s", variables);
    expect(html).toBe('<a href="https://x.test/?a=1&amp;b=2">Hi Ada &amp; co</a>');
  });
});
