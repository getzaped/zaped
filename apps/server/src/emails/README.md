# Emails

zaped's transactional emails. `@zaped/email` sends them through SES, and SES fills in the placeholders.

```
templates/<name>.html    one full HTML document per email; {{variable}} is escaped by SES
index.ts                 Email enum, Emails (the data each email needs), subjects, template loader
```

## Add an email

1. Add `templates/<name>.html`.
2. In `index.ts`, add `<NAME> = "<name>"` to `Email`, its data to `Emails`, its subject to `EMAIL_SUBJECTS`, and a line in `loadEmailTemplates`.
3. Send it: `mailer.send(Email.<NAME>, { to, subject: EMAIL_SUBJECTS[Email.<NAME>], data })`. The name and the data are type-checked.

Templates are read once when the server starts, so a missing file stops it from booting. Restart the dev server after editing a template.

Every send is logged as `email_sent` (with the SES message ID) or `email_failed` (with the error), along with the template and user ID. Outside production the log also carries the link from the email, so password reset can be tested locally without AWS credentials. In production links are never logged, because they contain live tokens.
