import type { Database } from "@zaped/db";

import { ListRepository } from "./list.repository";
import { TodoRepository } from "./todo.repository";

/** Holds every repository. Each one receives only the database. */
export class Repository {
  readonly list: ListRepository;
  readonly todo: TodoRepository;

  constructor(db: Database) {
    this.list = new ListRepository(db);
    this.todo = new TodoRepository(db);
  }
}
