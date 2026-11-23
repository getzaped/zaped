import { useEffect, useRef, useState, type PointerEvent } from "react";

import { MINUTES_PER_DAY, SNAP_MINUTES } from "../constants";
import { clamp, minutesAt, snap, snapDown } from "../lib/grid";
import { closeEventDisclosure } from "./use-event-disclosure";

export type EventDraft = {
  day: Date;
  start: number;
  end: number;
  selecting: boolean;
};

export function useEventDraft(blockMinutes: number) {
  const [draft, setDraft] = useState<EventDraft | null>(null);
  const stop = useRef<(() => void) | null>(null);

  useEffect(() => () => stop.current?.(), []);

  const begin = (day: Date, event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0 || event.target !== event.currentTarget) return;
    if (closeEventDisclosure()) return;
    event.preventDefault();
    const column = event.currentTarget;
    const anchor = clamp(
      snapDown(minutesAt(column, event.clientY)),
      0,
      MINUTES_PER_DAY - SNAP_MINUTES,
    );
    let moved = false;
    setDraft({ day, start: anchor, end: anchor + SNAP_MINUTES, selecting: true });

    const onMove = (move: globalThis.PointerEvent) => {
      const at = clamp(snap(minutesAt(column, move.clientY)), 0, MINUTES_PER_DAY);
      if (at !== anchor && at !== anchor + SNAP_MINUTES) moved = true;
      const start = Math.min(anchor, at);
      const end = Math.max(anchor + SNAP_MINUTES, at);
      setDraft({ day, start, end, selecting: true });
    };
    const onUp = () => {
      stop.current?.();
      setDraft((current) => {
        if (!current) return null;
        const end = moved ? current.end : Math.min(current.start + blockMinutes, MINUTES_PER_DAY);
        return { ...current, end, selecting: false };
      });
    };
    const onCancel = () => {
      stop.current?.();
      setDraft(null);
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

  return { draft, begin, clear: () => setDraft(null) };
}

export type EventDraftState = ReturnType<typeof useEventDraft>;
