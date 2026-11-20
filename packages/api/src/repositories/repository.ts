import type { Database } from "@zaped/db";

import { CalendarChannelRepository } from "./calendar-channel.repository";
import { CalendarConnectionRepository } from "./calendar-connection.repository";
import { CalendarEventRepository } from "./calendar-event.repository";
import { CalendarOAuthStateRepository } from "./calendar-oauth-state.repository";
import { CalendarRepository } from "./calendar.repository";
import { ListRepository } from "./list.repository";
import { PreferenceRepository } from "./preference.repository";
import { ProgressRepository } from "./progress.repository";
import { TodoRepository } from "./todo.repository";

/** Holds every repository. Each one receives only the database. */
export class Repository {
  readonly calendar: CalendarRepository;
  readonly calendarChannel: CalendarChannelRepository;
  readonly calendarConnection: CalendarConnectionRepository;
  readonly calendarEvent: CalendarEventRepository;
  readonly calendarOAuthState: CalendarOAuthStateRepository;
  readonly list: ListRepository;
  readonly preference: PreferenceRepository;
  readonly progress: ProgressRepository;
  readonly todo: TodoRepository;

  constructor(db: Database) {
    this.calendar = new CalendarRepository(db);
    this.calendarChannel = new CalendarChannelRepository(db);
    this.calendarConnection = new CalendarConnectionRepository(db);
    this.calendarEvent = new CalendarEventRepository(db);
    this.calendarOAuthState = new CalendarOAuthStateRepository(db);
    this.list = new ListRepository(db);
    this.preference = new PreferenceRepository(db);
    this.progress = new ProgressRepository(db);
    this.todo = new TodoRepository(db);
  }
}
