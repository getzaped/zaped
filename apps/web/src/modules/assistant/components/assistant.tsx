import {
  RiArrowUpLine,
  RiChatNewLine,
  RiCloseLine,
  RiSparkling2Fill,
  RiStopFill,
} from "@remixicon/react";
import { Button } from "@zaped/ui/components/button";
import { Kbd } from "@zaped/ui/components/kbd";
import { useEffect, useRef, useState, type FormEvent, type RefObject } from "react";

import { ASSISTANT_COPY } from "../constants";
import { useAssistant } from "../hooks/use-assistant";
import { AssistantMessages } from "./assistant-messages";

const ESCAPE_KEY = "Escape";

export function Assistant({
  inputRef,
  shortcutLabel,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  shortcutLabel: string;
}) {
  const {
    messages,
    proposals,
    isThinking,
    send,
    stop,
    reset,
    prepare,
    toggleRow,
    apply,
    undo,
    dismiss,
  } = useAssistant();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const ask = (question: string) => {
    setOpen(true);
    setText("");
    void send(question);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (text.trim() && !isThinking) ask(text);
  };

  return (
    <div
      ref={root}
      className="fixed right-5 bottom-5 z-40 flex w-100 max-w-[calc(100vw-2.5rem)] flex-col gap-2"
    >
      {open && (
        <section
          aria-label={ASSISTANT_COPY.LABEL}
          className="flex h-120 max-h-[calc(100svh-7rem)] flex-col overflow-hidden rounded-md bg-background shadow-md inset-ring inset-ring-border"
        >
          <header className="flex items-center gap-1 border-b border-border py-1 pr-1 pl-3">
            <span className="flex-1 text-sm font-medium">{ASSISTANT_COPY.LABEL}</span>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={ASSISTANT_COPY.NEW_CHAT}
              disabled={!messages.length}
              onClick={reset}
            >
              <RiChatNewLine />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={ASSISTANT_COPY.CLOSE}
              onClick={() => setOpen(false)}
            >
              <RiCloseLine />
            </Button>
          </header>
          <div className="flex min-h-0 flex-1 flex-col p-3">
            <AssistantMessages
              messages={messages}
              proposals={proposals}
              actions={{ toggleRow, apply, undo, dismiss }}
              isThinking={isThinking}
              onAsk={ask}
            />
          </div>
        </section>
      )}
      <form
        onSubmit={submit}
        aria-label={ASSISTANT_COPY.LABEL}
        className="flex items-center gap-1 rounded-md bg-[color:color-mix(in_srgb,var(--background)_88%,transparent)] p-1 pl-3 shadow-md inset-ring inset-ring-border backdrop-blur-lg transition-shadow focus-within:inset-ring-purple-base"
      >
        <RiSparkling2Fill className="size-4 shrink-0 text-purple-base" />
        <input
          ref={inputRef}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onFocus={() => {
            setOpen(true);
            prepare();
          }}
          onKeyDown={(event) => {
            if (event.key !== ESCAPE_KEY) return;
            setOpen(false);
            event.currentTarget.blur();
          }}
          placeholder={ASSISTANT_COPY.PLACEHOLDER}
          aria-label={ASSISTANT_COPY.LABEL}
          className="h-9 min-w-0 flex-1 bg-transparent px-1.5 text-sm text-foreground outline-none placeholder:text-subtle-foreground"
        />
        {isThinking ? (
          <Button type="button" size="icon-sm" aria-label={ASSISTANT_COPY.STOP} onClick={stop}>
            <RiStopFill />
          </Button>
        ) : text.trim() ? (
          <Button type="submit" size="icon-sm" aria-label={ASSISTANT_COPY.SEND}>
            <RiArrowUpLine />
          </Button>
        ) : (
          <Kbd className="mr-2">{shortcutLabel}</Kbd>
        )}
      </form>
    </div>
  );
}
