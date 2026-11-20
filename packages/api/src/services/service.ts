import type { Auth } from "@zaped/auth";

import { GoogleCalendarClient } from "../integrations/google/calendar.client";
import type { Repository } from "../repositories/repository";
import { CalendarSyncService } from "./calendar-sync.service";
import { CalendarService } from "./calendar.service";
import { ListService } from "./list.service";
import { PreferenceService } from "./preference.service";
import { ProgressService } from "./progress.service";
import { TodoService } from "./todo.service";

/** Holds every service; build dependencies first and pass them in. */
export class Service {
  readonly calendar: CalendarService;
  readonly calendarSync: CalendarSyncService;
  readonly list: ListService;
  readonly preference: PreferenceService;
  readonly todo: TodoService;
  readonly progress: ProgressService;

  constructor(repository: Repository, auth: Auth) {
    this.calendar = new CalendarService(repository.calendarConnection);
    this.calendarSync = new CalendarSyncService(
      repository.calendarConnection,
      repository.calendar,
      repository.calendarEvent,
      new GoogleCalendarClient(),
      auth,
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
