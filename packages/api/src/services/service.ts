import type { Repository } from "../repositories/repository";
import { TodoService } from "./todo.service";

/** Holds every service; build dependencies first and pass them in. */
export class Service {
  readonly todo: TodoService;

  constructor(repository: Repository) {
    this.todo = new TodoService(repository.todo);
  }
}
