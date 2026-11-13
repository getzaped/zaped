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
      if (event.defaultPrevented || event.repeat || latest.current.dragging) return;
      const mod = event.metaKey || event.ctrlKey;
      const match = ENTRIES.find(
        ([, shortcut]) =>
          shortcut.CODE === event.code && shortcut.ALT === event.altKey && shortcut.MOD === mod,
      );
      if (!match) return;
      if (!match[1].MOD && isTyping(event.target)) return;
      event.preventDefault();
      latest.current.handlers[match[0]]();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
