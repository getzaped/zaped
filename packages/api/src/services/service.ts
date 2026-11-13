import type { Repository } from "../repositories/repository";
import { ListService } from "./list.service";
import { PreferenceService } from "./preference.service";
import { ProgressService } from "./progress.service";
import { TodoService } from "./todo.service";

/** Holds every service; build dependencies first and pass them in. */
export class Service {
  readonly list: ListService;
  readonly preference: PreferenceService;
  readonly todo: TodoService;
  readonly progress: ProgressService;

  constructor(repository: Repository) {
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
