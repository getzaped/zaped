import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@zaped/ui/components/sonner";

import { orpc } from "@/shared/lib/orpc";

import { TODO_ERRORS } from "../constants";
import type { Todo, TodoActions, TodoPatch } from "../types";

type Snapshot = { previous?: Todo[] };

export function useTodos() {
  const queryClient = useQueryClient();
  const listKey = orpc.todo.getAll.queryKey();

  const refetch = () => queryClient.invalidateQueries({ queryKey: orpc.todo.key() });

  const refetchWhenIdle = () => {
    if (queryClient.isMutating({ mutationKey: orpc.todo.key() }) > 1) return;
    return refetch();
  };

  function optimistic<TInput>(apply: (todos: Todo[], input: TInput) => Todo[]) {
    return {
      onMutate: async (input: TInput): Promise<Snapshot> => {
        await queryClient.cancelQueries({ queryKey: listKey });
        const previous = queryClient.getQueryData<Todo[]>(listKey);
        queryClient.setQueryData<Todo[]>(listKey, (todos) => todos && apply(todos, input));
        return { previous };
      },
      onError: (_error: unknown, _input: TInput, snapshot?: Snapshot) => {
        if (snapshot?.previous) queryClient.setQueryData(listKey, snapshot.previous);
        toast.error(TODO_ERRORS.SAVE_FAILED);
      },
      onSettled: refetchWhenIdle,
    };
  }

  const query = useQuery(orpc.todo.getAll.queryOptions());
  const createMutation = useMutation(orpc.todo.create.mutationOptions({ onSuccess: refetch }));
  const updateMutation = useMutation(
    orpc.todo.update.mutationOptions(
      optimistic<{ id: string } & TodoPatch>((todos, { id, ...patch }) =>
        todos.map((todo) => (todo.id === id ? ({ ...todo, ...patch } as Todo) : todo)),
      ),
    ),
  );
  const toggleMutation = useMutation(
    orpc.todo.toggle.mutationOptions(
      optimistic<{ id: string; completed: boolean }>((todos, { id, completed }) =>
        todos.map((todo) => (todo.id === id ? { ...todo, completed } : todo)),
      ),
    ),
  );
  const deleteMutation = useMutation(
    orpc.todo.delete.mutationOptions(
      optimistic<{ id: string }>((todos, { id }) => todos.filter((todo) => todo.id !== id)),
    ),
  );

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
