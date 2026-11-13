import type { Repository } from "../repositories/repository";
import { ListService } from "./list.service";
import { TodoService } from "./todo.service";

/** Holds every service; build dependencies first and pass them in. */
export class Service {
  readonly list: ListService;
  readonly todo: TodoService;

  constructor(repository: Repository) {
    this.list = new ListService(repository.list);
    this.todo = new TodoService(repository.todo, this.list);
  }
}
