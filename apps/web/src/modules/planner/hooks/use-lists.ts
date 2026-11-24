import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { toast } from "@zaped/ui/components/sonner";

import { orpc } from "@/shared/lib/orpc";

import { TODO_ERRORS } from "../constants";
import type { List, ListActions, ListPatch } from "../types";

type Snapshot = { previous?: List[] };

export function useLists() {
  const queryClient = useQueryClient();
  const listKey = orpc.list.getAll.queryKey();

  const refetch = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: orpc.list.key() }),
      queryClient.invalidateQueries({ queryKey: orpc.todo.key() }),
    ]);

  const refetchWhenIdle = () => {
    if (queryClient.isMutating({ mutationKey: orpc.list.key() }) > 1) return;
    return refetch();
  };

  const query = useQuery(orpc.list.getAll.queryOptions());
  const createMutation = useMutation(orpc.list.create.mutationOptions({ onSuccess: refetch }));
  const deleteMutation = useMutation(orpc.list.delete.mutationOptions({ onSuccess: refetch }));
  const updateMutation = useMutation(
    orpc.list.update.mutationOptions({
      onMutate: async ({ id, ...patch }: { id: string } & ListPatch): Promise<Snapshot> => {
        await queryClient.cancelQueries({ queryKey: listKey });
        const previous = queryClient.getQueryData<List[]>(listKey);
        queryClient.setQueryData<List[]>(listKey, (lists) =>
          lists?.map((list) => (list.id === id ? { ...list, ...patch } : list)),
        );
        return { previous };
      },
      onError: (_error, _input, snapshot) => {
        if (snapshot?.previous) queryClient.setQueryData(listKey, snapshot.previous);
        toast.error(TODO_ERRORS.SAVE_FAILED);
      },
      onSettled: refetchWhenIdle,
    }),
  );

  const lists = useMemo(() => query.data ?? [], [query.data]);
  const listsById = useMemo(() => new Map(lists.map((list) => [list.id, list])), [lists]);
  const inbox = lists.find((list) => list.isInbox);

  const actions: ListActions = {
    create: (list) => createMutation.mutateAsync(list),
    update: (list, patch) => updateMutation.mutateAsync({ id: list.id, ...patch }),
    remove: (list) => deleteMutation.mutateAsync({ id: list.id }),
  };

  return { lists, listsById, inbox, actions };
}

export type ListsState = ReturnType<typeof useLists>;
