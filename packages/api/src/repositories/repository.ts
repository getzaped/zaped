import type { Database } from "@zaped/db";

import { TodoRepository } from "./todo.repository";

/** Holds every repository. Each one receives only the database. */
export class Repository {
  readonly todo: TodoRepository;

  constructor(db: Database) {
    this.todo = new TodoRepository(db);
  }
}
