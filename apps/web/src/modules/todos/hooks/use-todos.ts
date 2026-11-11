import { useMutation, useQuery } from "@tanstack/react-query";

import { orpc } from "@/shared/lib/orpc";

export type TodoId = number;

export function useTodos({ onCreated }: { onCreated?: () => void } = {}) {
  const todos = useQuery(orpc.todo.getAll.queryOptions());

  const createMutation = useMutation(
    orpc.todo.create.mutationOptions({
      onSuccess: () => {
        todos.refetch();
        onCreated?.();
      },
    }),
  );
  const toggleMutation = useMutation(
    orpc.todo.toggle.mutationOptions({
      onSuccess: () => {
        todos.refetch();
      },
    }),
  );
  const deleteMutation = useMutation(
    orpc.todo.delete.mutationOptions({
      onSuccess: () => {
        todos.refetch();
      },
    }),
  );

  return {
    todos,
    isCreating: createMutation.isPending,
    create: (text: string) => createMutation.mutate({ text }),
    toggle: (id: TodoId, completed: boolean) =>
      toggleMutation.mutate({ id, completed: !completed }),
    remove: (id: TodoId) => deleteMutation.mutate({ id }),
  };
}
