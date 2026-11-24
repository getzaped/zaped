# Reminders

## Refactor: password reset and email (from PR #23, merged 2026-11-24)

Merged to ship, with a cleanup pass deferred. When picking this up:

- [ ] Review `packages/email` and `apps/server/src/emails` together. The open questions are the shape of `createMailer`, the `Emails` / `EMAIL_SUBJECTS` / `loadEmailTemplates` trio (one registry instead of three things to keep in sync?), and where templates load from (currently `process.cwd()` + `src/emails/templates`).
- [ ] Move the `sendResetPassword` hook body out of `apps/server/src/app/container.ts` (the send, the sent/failed logging, the dev-only link) into one email-sending helper before a second email copies it.
- [ ] Decide whether to keep the dev-only reset link in `email_failed` / `email_sent` logs, or replace it with something explicit.
- [ ] Add a plain-text part to emails if deliverability needs it. SES `TemplateContent.Text` is supported.
- [ ] Web auth forms: `sign-in`, `sign-up`, `forgot-password` and `reset-password` repeat the same field, error and submit markup. Pull out a shared field component.
- [ ] Resolve the review threads left on PR #23.
- [ ] Before relying on staging email: finish SES setup E1–E6 and E8 (plan at `apps/web/notes/explorations/password-reset/index.html`), then check a real SES-rendered email in the sandbox-verified inbox.
