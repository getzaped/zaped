import { createContext, useContext } from "react";

import type { ListsState } from "./hooks/use-lists";

const ListsContext = createContext<ListsState | null>(null);

export const ListsProvider = ListsContext.Provider;

export function usePlannerLists() {
  const lists = useContext(ListsContext);
  if (!lists) throw new Error("usePlannerLists must be used inside ListsProvider");
  return lists;
}
