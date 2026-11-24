import { Repository, Service, createRouter } from "@zaped/api";
import { createAuth } from "@zaped/auth";
import { closeDb, createDb } from "@zaped/db";
import { createFileSource, createMailer, createSender } from "@zaped/email";
import { log } from "evlog";

import { createAppConfig } from "../config/app.config";
import { ENV, desktopOrigins } from "../config/env.server";
import { EMAIL_LAYOUT, EMAILS, Email } from "../emails";

const config = createAppConfig(ENV);

// infrastructure
export const db = createDb(config.db);
const mailer = createMailer({
  sender: createSender(config.email.sender),
  templates: EMAILS,
  source: createFileSource(config.email.templatesDir, { cache: config.email.cache }),
  layout: EMAIL_LAYOUT,
});

// layers, in dependency order
const repository = new Repository(db);
const service = new Service(repository, config.service);

// auth:generate loads this file
export const auth = createAuth(config.auth, db, desktopOrigins, {
  onUserCreated: (user) => service.list.ensureInbox(user.id),
  sendResetPassword: async ({ user, url }) => {
    void mailer
      .send(Email.PASSWORD_RESET, user.email, { name: user.name, url })
      .catch((error: unknown) =>
        log.error({ action: "password_reset_email", userId: user.id, error }),
      );
  },
});

export const router = createRouter(service);

export async function shutdown() {
  await service.jobs.close();
  await closeDb(db);
}
