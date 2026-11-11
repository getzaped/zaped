import { Button } from "@zaped/ui/components/button";
import { Checkbox } from "@zaped/ui/components/checkbox";
import { Trash2 } from "lucide-react";

import type { TodoId } from "../hooks/use-todos";

type TodoItemProps = {
  todo: { id: TodoId; text: string; completed: boolean };
  onToggle: (id: TodoId, completed: boolean) => void;
  onDelete: (id: TodoId) => void;
};

export function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  return (
    <li className="flex items-center justify-between rounded-md border p-2">
      <div className="flex items-center space-x-2">
        <Checkbox
          checked={todo.completed}
          onCheckedChange={() => onToggle(todo.id, todo.completed)}
          id={`todo-${todo.id}`}
        />
        <label htmlFor={`todo-${todo.id}`} className={`${todo.completed ? "line-through" : ""}`}>
          {todo.text}
        </label>
      </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onDelete(todo.id)}
        aria-label="Delete todo"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </li>
  );
}
