import { create } from "zustand";

export enum DraftKind {
  TIMED = "timed",
  MONTH = "month",
}

export type Draft =
  | { kind: DraftKind.TIMED; day: Date; start: number; end: number; selecting: boolean }
  | { kind: DraftKind.MONTH; day: Date };

type DraftState = {
  draft: Draft | null;
  pendingTitle: string | null;
  set: (draft: Draft) => void;
  submit: (title: string) => void;
  clear: () => void;
  dismiss: () => void;
};

export const useDraft = create<DraftState>((set, get) => ({
  draft: null,
  pendingTitle: null,
  set: (draft) => set({ draft, pendingTitle: null }),
  submit: (pendingTitle) => set({ pendingTitle }),
  clear: () => set({ draft: null, pendingTitle: null }),
  dismiss: () => {
    if (get().pendingTitle === null) set({ draft: null });
  },
}));
