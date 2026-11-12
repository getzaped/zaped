import { createFileRoute } from "@tanstack/react-router";

import { TodosPage } from "@/modules/todos";

export const Route = createFileRoute("/_auth/todos")({
  component: TodosPage,
});
