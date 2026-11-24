# @zaped/email

Sends transactional email through Amazon SES. SES renders the templates itself (Handlebars syntax: `{{name}}` is HTML-escaped, `{{{name}}}` isn't), so this package doesn't render anything.

```ts
type Emails = { "password-reset": { name: string; url: string } };

const mailer = createMailer<Emails>(
  { from: "zaped <no-reply@example.com>", region: "ap-south-1" },
  { "password-reset": html },
);

const messageId = await mailer.send("password-reset", {
  to,
  subject: "Reset your password",
  data: { name, url },
});
```

- **The caller owns the templates.** It passes each email's HTML when creating the mailer, and the subject with every send. The subject can use placeholders too.
- **Type checking:** `send` checks the template name and its `data` against the type you pass to `createMailer`.
- **`send` returns the SES message ID or throws.** The caller logs the outcome either way.
- **Credentials** come from the default AWS chain, which on EC2 means the instance role. No keys are configured.
