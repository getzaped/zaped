import { JobClient, type JobClientConfig } from "@zaped/jobs";

import { EmailTransportKind } from "../constants/email";
import { GoogleCalendarClient } from "../integrations/google/calendar.client";
import { GoogleOAuth, type GoogleOAuthConfig } from "../integrations/google/oauth.client";
import { TokenCipher } from "../integrations/token.cipher";
import type { Repository } from "../repositories/repository";
import { CalendarChannelService } from "./calendar-channel.service";
import { CalendarConnectionService } from "./calendar-connection.service";
import { CalendarCredentialService } from "./calendar-credential.service";
import { CalendarEventService } from "./calendar-event.service";
import { CalendarSyncService } from "./calendar-sync.service";
import { CalendarService } from "./calendar.service";
import { EmailService, createEmailTransport, type EmailConfig } from "./email.service";
import { ListService } from "./list.service";
import { PreferenceService } from "./preference.service";
import { ProgressService } from "./progress.service";
import { TodoService } from "./todo.service";

export type ServiceConfig = {
  google: GoogleOAuthConfig;
  tokenKey: string;
  calendarReturnUrl: string;
  calendarAppReturnUrl?: string;
  jobs: JobClientConfig;
  calendarWebhookUrl?: string;
  email?: EmailConfig;
};

/** Holds every service; build dependencies first and pass them in. */
export class Service {
  readonly calendar: CalendarService;
  readonly calendarChannel: CalendarChannelService;
  readonly calendarConnection: CalendarConnectionService;
  readonly calendarCredentials: CalendarCredentialService;
  readonly calendarEvent: CalendarEventService;
  readonly calendarSync: CalendarSyncService;
  readonly email: EmailService;
  readonly jobs: JobClient;
  readonly list: ListService;
  readonly preference: PreferenceService;
  readonly todo: TodoService;
  readonly progress: ProgressService;

  constructor(repository: Repository, config: ServiceConfig) {
    this.jobs = new JobClient(config.jobs);
    this.email = new EmailService(
      createEmailTransport(config.email ?? { transport: EmailTransportKind.LOG }),
    );
    const googleOAuth = new GoogleOAuth(config.google);
    const googleCalendar = new GoogleCalendarClient();
    this.calendarCredentials = new CalendarCredentialService(
      repository.calendarConnection,
      googleOAuth,
      new TokenCipher(config.tokenKey),
    );
    this.calendarSync = new CalendarSyncService(
      repository.calendarConnection,
      repository.calendar,
      repository.calendarEvent,
      googleCalendar,
      this.calendarCredentials,
    );
    this.calendarEvent = new CalendarEventService(
      repository.calendarEvent,
      repository.calendar,
      repository.calendarConnection,
      googleCalendar,
      this.calendarCredentials,
    );
    this.calendar = new CalendarService(
      repository.calendarConnection,
      repository.calendar,
      repository.calendarEvent,
      repository.preference,
    );
    this.calendarChannel = new CalendarChannelService(
      repository.calendarChannel,
      repository.calendar,
      repository.calendarConnection,
      googleCalendar,
      this.calendarCredentials,
      this.jobs,
      config.calendarWebhookUrl ?? null,
    );
    this.calendarConnection = new CalendarConnectionService(
      repository.calendarConnection,
      repository.calendarOAuthState,
      googleOAuth,
      this.calendarCredentials,
      this.jobs,
      this.calendarChannel,
      config.calendarReturnUrl,
      config.calendarAppReturnUrl ?? null,
    );
    this.list = new ListService(repository.list);
    this.preference = new PreferenceService(repository.preference);
    this.todo = new TodoService(repository.todo, this.list);
    this.progress = new ProgressService(repository.progress, {
      preference: this.preference,
      list: this.list,
      todo: this.todo,
    });
  }
}
