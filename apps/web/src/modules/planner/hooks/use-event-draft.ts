import { useEffect, useRef, type PointerEvent } from "react";

import { MINUTES_PER_DAY, SNAP_MINUTES } from "../constants";
import { eventPopover } from "../lib/event-popover";
import { clamp, minutesAt, snap, snapDown } from "../lib/grid";
import { DraftKind, useDraft } from "./use-draft";

export function useEventDraft() {
  const stop = useRef<(() => void) | null>(null);

  useEffect(() => () => stop.current?.(), []);

  const begin = (day: Date, event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0 || event.target !== event.currentTarget || eventPopover.isOpen) return;
    event.preventDefault();
    const { set, clear } = useDraft.getState();
    const column = event.currentTarget;
    const anchor = clamp(
      snapDown(minutesAt(column, event.clientY)),
      0,
      MINUTES_PER_DAY - SNAP_MINUTES,
    );
    let range: { start: number; end: number } | null = null;

    const onMove = (move: globalThis.PointerEvent) => {
      const at = clamp(snap(minutesAt(column, move.clientY)), 0, MINUTES_PER_DAY);
      if (!range && (at === anchor || at === anchor + SNAP_MINUTES)) return;
      range = { start: Math.min(anchor, at), end: Math.max(anchor + SNAP_MINUTES, at) };
      set({ kind: DraftKind.TIMED, day, ...range, selecting: true });
    };
    const onUp = () => {
      stop.current?.();
      if (range) set({ kind: DraftKind.TIMED, day, ...range, selecting: false });
      else clear();
    };
    const onCancel = () => {
      stop.current?.();
      clear();
    };

    column.setPointerCapture(event.pointerId);
    column.addEventListener("pointermove", onMove);
    column.addEventListener("pointerup", onUp);
    column.addEventListener("pointercancel", onCancel);
    stop.current = () => {
      column.removeEventListener("pointermove", onMove);
      column.removeEventListener("pointerup", onUp);
      column.removeEventListener("pointercancel", onCancel);
      stop.current = null;
    };
  };

  return { begin };
}
