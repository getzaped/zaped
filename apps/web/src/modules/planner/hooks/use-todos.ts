import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { orpc } from "@/shared/lib/orpc";

import type { TodoActions } from "../types";

export function useTodos() {
  const queryClient = useQueryClient();
  const refetchOnSuccess = {
    onSuccess: () => queryClient.invalidateQueries({ queryKey: orpc.todo.key() }),
  };

  const query = useQuery(orpc.todo.getAll.queryOptions());
  const createMutation = useMutation(orpc.todo.create.mutationOptions(refetchOnSuccess));
  const updateMutation = useMutation(orpc.todo.update.mutationOptions(refetchOnSuccess));
  const toggleMutation = useMutation(orpc.todo.toggle.mutationOptions(refetchOnSuccess));
  const deleteMutation = useMutation(orpc.todo.delete.mutationOptions(refetchOnSuccess));

  const actions: TodoActions = {
    create: (todo) => createMutation.mutateAsync(todo),
    update: (todo, patch) => updateMutation.mutate({ id: todo.id, ...patch }),
    toggle: (todo) => toggleMutation.mutate({ id: todo.id, completed: !todo.completed }),
    remove: (todo) => deleteMutation.mutate({ id: todo.id }),
  };

  return {
    todos: query.data ?? [],
    isLoading: query.isLoading,
    isCreating: createMutation.isPending,
    actions,
  };
}
