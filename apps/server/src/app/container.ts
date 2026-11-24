import { Repository, Service, createRouter } from "@zaped/api";
import { createAuth } from "@zaped/auth";
import { closeDb, createDb } from "@zaped/db";
import { createMailer } from "@zaped/email";
import { log } from "evlog";

import { createAppConfig } from "../config/app.config";
import { ENV, desktopOrigins } from "../config/env.server";
import { EMAIL_LOG, EMAIL_SUBJECTS, Email, type Emails, loadEmailTemplates } from "../emails";

const config = createAppConfig(ENV);

// infrastructure
export const db = createDb(config.db);
const mailer = createMailer<Emails>(config.email, loadEmailTemplates());

// layers, in dependency order
const repository = new Repository(db);
const service = new Service(repository, config.service);

// auth:generate loads this file
export const auth = createAuth(config.auth, db, desktopOrigins, {
  onUserCreated: (user) => service.list.ensureInbox(user.id),
  sendResetPassword: async ({ user, url }) => {
    const event = {
      template: Email.PASSWORD_RESET,
      userId: user.id,
      ...(ENV.NODE_ENV === "production" ? {} : { url }),
    };
    void mailer
      .send(Email.PASSWORD_RESET, {
        to: user.email,
        subject: EMAIL_SUBJECTS[Email.PASSWORD_RESET],
        data: { name: user.name, url },
      })
      .then((messageId) => log.info({ action: EMAIL_LOG.SENT, ...event, messageId }))
      .catch((error: unknown) => log.error({ action: EMAIL_LOG.FAILED, ...event, error }));
  },
});

export const router = createRouter(service);

export async function shutdown() {
  await service.jobs.close();
  await closeDb(db);
}
