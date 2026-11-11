import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@zaped/ui/components/card";
import { Loader2 } from "lucide-react";
import { useState } from "react";

import { TodoForm } from "../components/todo-form";
import { TodoItem } from "../components/todo-item";
import { useTodos } from "../hooks/use-todos";

export function TodosPage() {
  const [newTodoText, setNewTodoText] = useState("");
  const { todos, isCreating, create, toggle, remove } = useTodos({
    onCreated: () => setNewTodoText(""),
  });

  return (
    <div className="mx-auto w-full max-w-md py-10">
      <Card>
        <CardHeader>
          <CardTitle>Todo List</CardTitle>
          <CardDescription>Manage your tasks efficiently</CardDescription>
        </CardHeader>
        <CardContent>
          <TodoForm
            value={newTodoText}
            onChange={setNewTodoText}
            onSubmit={create}
            isPending={isCreating}
          />

          {todos.isLoading ? (
            <div className="flex justify-center py-4">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : todos.data?.length === 0 ? (
            <p className="py-4 text-center">No todos yet. Add one above!</p>
          ) : (
            <ul className="space-y-2">
              {todos.data?.map((todo) => (
                <TodoItem key={todo.id} todo={todo} onToggle={toggle} onDelete={remove} />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
