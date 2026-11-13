import { useDndContext } from "@dnd-kit/core";
import { useEffect, useRef } from "react";

import { SHORTCUTS, Shortcut } from "../constants";

const TYPING_SELECTOR = "input, textarea, select, [contenteditable=''], [contenteditable='true']";

const isTyping = (target: EventTarget | null) =>
  target instanceof Element && target.closest(TYPING_SELECTOR) !== null;

const ENTRIES = Object.entries(SHORTCUTS) as [Shortcut, (typeof SHORTCUTS)[Shortcut]][];

export function usePlannerShortcuts(handlers: Record<Shortcut, () => void>) {
  const { active } = useDndContext();
  const latest = useRef({ handlers, dragging: active !== null });
  latest.current = { handlers, dragging: active !== null };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.repeat) return;
      if (latest.current.dragging || isTyping(event.target)) return;
      const match = ENTRIES.find(
        ([, shortcut]) => shortcut.CODE === event.code && shortcut.ALT === event.altKey,
      );
      if (!match) return;
      event.preventDefault();
      latest.current.handlers[match[0]]();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
