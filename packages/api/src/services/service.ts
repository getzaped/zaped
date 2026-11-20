import { GoogleCalendarClient } from "../integrations/google/calendar.client";
import { GoogleOAuth, type GoogleOAuthConfig } from "../integrations/google/oauth.client";
import { TokenCipher } from "../integrations/token.cipher";
import type { Repository } from "../repositories/repository";
import { CalendarCredentialService } from "./calendar-credential.service";
import { CalendarSyncService } from "./calendar-sync.service";
import { ListService } from "./list.service";
import { PreferenceService } from "./preference.service";
import { ProgressService } from "./progress.service";
import { TodoService } from "./todo.service";

export type ServiceConfig = {
  google: GoogleOAuthConfig;
  tokenKey: string;
};

/** Holds every service; build dependencies first and pass them in. */
export class Service {
  readonly calendarCredentials: CalendarCredentialService;
  readonly calendarSync: CalendarSyncService;
  readonly list: ListService;
  readonly preference: PreferenceService;
  readonly todo: TodoService;
  readonly progress: ProgressService;

  constructor(repository: Repository, config: ServiceConfig) {
    this.calendarCredentials = new CalendarCredentialService(
      repository.calendarConnection,
      new GoogleOAuth(config.google),
      new TokenCipher(config.tokenKey),
    );
    this.calendarSync = new CalendarSyncService(
      repository.calendarConnection,
      repository.calendar,
      repository.calendarEvent,
      new GoogleCalendarClient(),
      this.calendarCredentials,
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
