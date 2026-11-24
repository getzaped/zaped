# @zaped/email

A small, app-agnostic engine for transactional email. It has no templates, copy or branding of its own. The app passes in its templates and chooses a provider.

```ts
const templates = defineTemplates({
  "password-reset": defineTemplate<{ name: string; url: string }>({
    subject: "Reset your password",
  }),
});

const mailer = createMailer({
  sender: createSender({ provider: EmailProvider.SES, from, region }),
  templates,
  source: createFileSource("/path/to/templates", { cache: true }),
  layout: "layout",
});

await mailer.send("password-reset", user.email, { name: user.name, url });
```

## Pieces

| Piece                                | Job                                                                                                                                                                                                                                                  |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defineTemplate` / `defineTemplates` | Declare each email's subject (a string or a function of the variables) and its variables type. `send` is checked against it.                                                                                                                         |
| `TemplateSource`                     | Where template files come from. `createFileSource(dir)` reads `<name>.html` and `<name>.txt` from disk, and can cache. `createMemorySource(files)` is for tests.                                                                                     |
| Renderer                             | Fills `{{key}}` (HTML-escaped in `.html`, raw in `.txt`) and `{{{key}}}` (never escaped, for trusted markup). With a layout, the body goes into the layout's `{{{content}}}` and the subject into `{{subject}}`. A placeholder with no value throws. |
| `EmailSender`                        | Delivers a rendered message. Built in: `ses` (SES v2, default AWS credential chain) and `log` (stdout).                                                                                                                                              |
| `createMailer`                       | Puts the pieces together and checks every registered template, plus the layout, exists before returning.                                                                                                                                             |

## Add a provider

1. Add `src/providers/<provider>.sender.ts` with a class implementing `EmailSender`.
2. Add a member to `EmailProvider`, add its config to `SenderConfig`, and add a case in `createSender` (`src/providers/index.ts`).

Apps then only change the config they pass to `createSender`.
