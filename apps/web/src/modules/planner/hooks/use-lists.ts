import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";

import { orpc } from "@/shared/lib/orpc";

import type { List, ListActions } from "../types";

export function useLists() {
  const queryClient = useQueryClient();
  const refetchOnSuccess = {
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: orpc.list.key() }),
        queryClient.invalidateQueries({ queryKey: orpc.todo.key() }),
      ]),
  };

  const query = useQuery(orpc.list.getAll.queryOptions());
  const createMutation = useMutation(orpc.list.create.mutationOptions(refetchOnSuccess));
  const updateMutation = useMutation(orpc.list.update.mutationOptions(refetchOnSuccess));
  const deleteMutation = useMutation(orpc.list.delete.mutationOptions(refetchOnSuccess));

  const lists = useMemo(() => query.data ?? [], [query.data]);
  const listsById = useMemo(() => new Map(lists.map((list) => [list.id, list])), [lists]);
  const inbox = lists.find((list) => list.isInbox);

  const actions: ListActions = {
    create: (list) => createMutation.mutateAsync(list),
    update: (list: List, patch) => updateMutation.mutateAsync({ id: list.id, ...patch }),
    remove: (list: List) => deleteMutation.mutateAsync({ id: list.id }),
  };

  return { lists, listsById, inbox, actions };
}

export type ListsState = ReturnType<typeof useLists>;
