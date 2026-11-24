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
  anchor: Element | null;
  set: (draft: Draft) => void;
  submit: (title: string) => void;
  clear: () => void;
  setAnchor: (anchor: Element) => void;
};

export const useDraft = create<DraftState>((set) => ({
  draft: null,
  pendingTitle: null,
  anchor: null,
  set: (draft) => set({ draft, pendingTitle: null }),
  submit: (pendingTitle) => set({ pendingTitle }),
  clear: () => set({ draft: null, pendingTitle: null }),
  setAnchor: (anchor) => set({ anchor }),
}));

export const isComposing = (draft: Draft | null) =>
  draft !== null && (draft.kind === DraftKind.MONTH || !draft.selecting);
