import { useQueryClient } from "@tanstack/react-query";
import type { ChatSession } from "firebase/ai";
import { useRef, useState } from "react";

import { usePreferences } from "@/shared/hooks/use-preferences";
import { orpc } from "@/shared/lib/orpc";

import { ASSISTANT_ERRORS, ChatRole } from "../constants";
import { toDay } from "../lib/agenda";
import { describeError, loadChat } from "../lib/load-chat";
import type { AssistantData, ChatMessage } from "../types";

const message = (role: ChatRole, text: string, steps: ChatMessage["steps"] = []): ChatMessage => ({
  id: crypto.randomUUID(),
  role,
  text,
  steps,
});

export function useAssistant() {
  const queryClient = useQueryClient();
  const { preferences } = usePreferences();
  const latest = useRef(preferences);
  latest.current = preferences;
  const chat = useRef<ChatSession | null>(null);
  const running = useRef<AbortController | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isThinking, setThinking] = useState(false);

  const data: AssistantData = {
    now: () => new Date(),
    dayStartHour: () => latest.current.dayStartHour,
    todos: () => queryClient.fetchQuery(orpc.todo.getAll.queryOptions()),
    lists: () => queryClient.fetchQuery(orpc.list.getAll.queryOptions()),
    events: (from, to) =>
      queryClient.fetchQuery(
        orpc.calendar.getEvents.queryOptions({
          input: { from, to, fromDay: toDay(from), toDay: toDay(to) },
        }),
      ),
  };

  const append = (next: ChatMessage) => setMessages((current) => [...current, next]);

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || running.current) return;
    const controller = new AbortController();
    running.current = controller;
    append(message(ChatRole.USER, question));
    setThinking(true);

    try {
      const { ask, startChat } = await loadChat();
      const session = chat.current ?? startChat(new Date(), latest.current.clockFormat);
      chat.current = session;
      const reply = await ask(session, question, data, controller.signal);
      append(message(ChatRole.ASSISTANT, reply.text || ASSISTANT_ERRORS.FAILED, reply.steps));
    } catch (error) {
      chat.current = null;
      if (!controller.signal.aborted) {
        append(message(ChatRole.ERROR, ASSISTANT_ERRORS[await describeError(error)]));
      }
    } finally {
      if (running.current === controller) {
        running.current = null;
        setThinking(false);
      }
    }
  };

  const stop = () => {
    running.current?.abort();
    running.current = null;
    chat.current = null;
    setThinking(false);
  };

  const reset = () => {
    stop();
    setMessages([]);
  };

  const prepare = () => void loadChat().catch(() => undefined);

  return { messages, isThinking, send, stop, reset, prepare };
}
