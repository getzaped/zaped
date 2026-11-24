# Emails

zaped's transactional emails. The sending engine lives in `@zaped/email`; this folder holds what we send.

```
templates/
  layout.html            shared wrapper; {{subject}} and {{{content}}} are filled in
  <name>.html            HTML body
  <name>.txt             plain-text body
index.ts                 Email enum + EMAILS registry (subject and variables per email)
```

## Add an email

1. Add `templates/<name>.html` and `templates/<name>.txt`. Use `{{variable}}`, which is escaped in HTML.
2. Add `<NAME> = "<name>"` to `Email` and register it in `EMAILS` with its subject and variables:
   `defineTemplate<{ name: string }>({ subject: "…" })`. The subject can also be a function of the variables.
3. Send it: `mailer.send(Email.<NAME>, to, { … })`. The name and the variables are type-checked.

The server checks at startup that every registered email has both files, so a missing template stops it from booting instead of failing at send time. Locally, templates are reread on every send, so edits show up without a restart. In production they're cached.
