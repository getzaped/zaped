# @zaped/email

Transactional email: templates on disk, rendered with `{{placeholders}}`, sent through a swappable provider.

```ts
const mailer = createMailer({ provider: EmailProvider.SES, from, region });
await mailer.send(EmailTemplate.PASSWORD_RESET, user.email, { name: user.name, url });
```

## Layout

```
templates/
  layout.html            shared wrapper; the email body goes into {{{content}}}
  password-reset.html    HTML body
  password-reset.txt     plain-text body
src/
  constants.ts           EmailTemplate, EmailProvider, subjects
  types.ts               TemplateVariables: the values each template needs
  render.ts              loads templates, fills placeholders
  mailer.ts              Mailer and createMailer
  providers/             one file per provider (log, ses)
```

`{{name}}` is HTML-escaped in `.html` files and inserted as-is in `.txt` files. `{{{name}}}` is never escaped and is only for trusted markup, such as `{{{content}}}` in the layout. A placeholder with no value throws, so a typo fails loudly instead of sending a broken email.

## Add an email

1. Add `templates/<name>.html` and `templates/<name>.txt`.
2. In `src/constants.ts`, add a member to `EmailTemplate` with the value `<name>`, plus its subject in `EMAIL_SUBJECTS`.
3. In `src/types.ts`, add the template's variables to `TemplateVariables`.
4. Call `mailer.send(EmailTemplate.<NAME>, to, variables)`. The variables are type-checked against step 3.

## Add a provider

1. Add `src/providers/<provider>.provider.ts` with a class that implements `EmailSender` (`send(message)`).
2. Add a member to `EmailProvider`, add its config to `MailerConfig`, and add a case in `createSender` in `src/mailer.ts`.
3. Map the server env to the new config in `apps/server/src/config/app.config.ts`.

Templates and callers don't change.

## Local development

`EMAIL_PROVIDER=log` (the server default) prints each email, links included, to stdout instead of sending it.
