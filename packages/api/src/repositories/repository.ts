import type { Database } from "@zaped/db";

import { ListRepository } from "./list.repository";
import { PreferenceRepository } from "./preference.repository";
import { ProgressRepository } from "./progress.repository";
import { TodoRepository } from "./todo.repository";

/** Holds every repository. Each one receives only the database. */
export class Repository {
  readonly list: ListRepository;
  readonly preference: PreferenceRepository;
  readonly progress: ProgressRepository;
  readonly todo: TodoRepository;

  constructor(db: Database) {
    this.list = new ListRepository(db);
    this.preference = new PreferenceRepository(db);
    this.progress = new ProgressRepository(db);
    this.todo = new TodoRepository(db);
  }
}
