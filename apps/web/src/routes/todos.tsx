import { createFileRoute } from "@tanstack/react-router";

import { TodosPage } from "@/modules/todos";

export const Route = createFileRoute("/todos")({
  component: TodosPage,
});
