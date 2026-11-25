import { useQueryClient } from "@tanstack/react-query";
import type { ChatSession } from "firebase/ai";
import { useRef, useState } from "react";

import { WRITABLE_CALENDAR_ROLES } from "@/constants/calendar";
import { usePreferences } from "@/shared/hooks/use-preferences";
import { client, orpc } from "@/shared/lib/orpc";

import { ASSISTANT_ERRORS, ChatRole, ProposalStatus } from "../constants";
import { toDay } from "../lib/agenda";
import { applyChanges, undoChanges, type ChangeApi } from "../lib/apply";
import { describeError, loadChat } from "../lib/load-chat";
import type { AssistantData, CalendarEvent, ChatMessage, Proposal } from "../types";

const message = (
  role: ChatRole,
  text: string,
  steps: ChatMessage["steps"] = [],
  proposalIds: string[] = [],
): ChatMessage => ({ id: crypto.randomUUID(), role, text, steps, proposalIds });

const changeApi: ChangeApi = {
  createTodo: (input) => client.todo.create(input),
  updateTodo: (input) => client.todo.update(input),
  toggleTodo: (input) => client.todo.toggle(input),
  deleteTodo: (input) => client.todo.delete(input),
  createEvent: (input) => client.calendarEvent.create(input),
  updateEvent: (input) => client.calendarEvent.update(input),
  deleteEvent: (input) => client.calendarEvent.delete(input),
  respond: (input) => client.calendarEvent.respond(input),
};

export function useAssistant() {
  const queryClient = useQueryClient();
  const { preferences } = usePreferences();
  const latest = useRef(preferences);
  latest.current = preferences;
  const chat = useRef<ChatSession | null>(null);
  const running = useRef<AbortController | null>(null);
  const seenEvents = useRef(new Map<string, CalendarEvent>());
  const notes = useRef<string[]>([]);
  const turn = useRef<string[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [proposals, setProposals] = useState<Record<string, Proposal>>({});
  const current = useRef(proposals);
  current.current = proposals;
  const [isThinking, setThinking] = useState(false);

  const data: AssistantData = {
    now: () => new Date(),
    dayStartHour: () => latest.current.dayStartHour,
    clock: () => latest.current.clockFormat,
    todos: () => queryClient.fetchQuery(orpc.todo.getAll.queryOptions()),
    lists: () => queryClient.fetchQuery(orpc.list.getAll.queryOptions()),
    calendars: async () => {
      const connections = await queryClient.fetchQuery(orpc.calendar.getConnections.queryOptions());
      return connections.flatMap((connection) =>
        connection.calendars
          .filter((calendar) => WRITABLE_CALENDAR_ROLES.has(calendar.accessRole))
          .map((calendar) => ({
            id: calendar.id,
            name: calendar.name,
            isDefault: calendar.isDefault,
          })),
      );
    },
    events: (from, to) =>
      queryClient.fetchQuery(
        orpc.calendar.getEvents.queryOptions({
          input: { from, to, fromDay: toDay(from), toDay: toDay(to) },
        }),
      ),
    seenEvents: seenEvents.current,
    propose: (proposal) => {
      setProposals((all) => ({ ...all, [proposal.id]: proposal }));
      turn.current.push(proposal.id);
    },
  };

  const append = (next: ChatMessage) => setMessages((all) => [...all, next]);

  const update = (id: string, change: (proposal: Proposal) => Proposal) =>
    setProposals((all) => {
      const proposal = all[id];
      return proposal ? { ...all, [id]: change(proposal) } : all;
    });

  const refresh = async () => {
    seenEvents.current.clear();
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: orpc.todo.key() }),
      queryClient.invalidateQueries({ queryKey: orpc.calendar.key() }),
    ]);
  };

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || running.current) return;
    const controller = new AbortController();
    running.current = controller;
    const pending = notes.current.splice(0);
    turn.current = [];
    append(message(ChatRole.USER, question));
    setThinking(true);

    try {
      const { ask, startChat } = await loadChat();
      const session = chat.current ?? startChat(new Date(), latest.current.clockFormat);
      chat.current = session;
      const reply = await ask(session, question, pending, data, controller.signal);
      append(
        message(
          ChatRole.ASSISTANT,
          reply.text || ASSISTANT_ERRORS.FAILED,
          reply.steps,
          turn.current,
        ),
      );
    } catch (error) {
      chat.current = null;
      notes.current.unshift(...pending);
      if (!controller.signal.aborted) {
        const kind = await describeError(error);
        append(message(ChatRole.ERROR, ASSISTANT_ERRORS[kind], [], turn.current));
      }
    } finally {
      if (running.current === controller) {
        running.current = null;
        setThinking(false);
      }
    }
  };

  const toggleRow = (id: string, rowId: string) =>
    update(id, (proposal) => ({
      ...proposal,
      selected: proposal.selected.includes(rowId)
        ? proposal.selected.filter((selected) => selected !== rowId)
        : [...proposal.selected, rowId],
    }));

  const apply = async (id: string) => {
    const proposal = current.current[id];
    if (!proposal || proposal.status !== ProposalStatus.PENDING) return;
    const rows = proposal.rows.filter((row) => proposal.selected.includes(row.id));
    if (!rows.length) return;
    update(id, (item) => ({ ...item, status: ProposalStatus.APPLYING }));
    const { results, undo } = await applyChanges(rows, changeApi);
    const failed = rows.filter((row) => !results[row.id]?.ok).length;
    update(id, (item) => ({
      ...item,
      results,
      undo,
      status: failed ? ProposalStatus.PARTLY_APPLIED : ProposalStatus.APPLIED,
    }));
    notes.current.push(
      `[Update] The user applied ${rows.length - failed} of ${proposal.rows.length} changes from "${proposal.summary}"${failed ? `; ${failed} failed` : ""}. Look things up again before suggesting more changes.`,
    );
    await refresh();
  };

  const undo = async (id: string) => {
    const proposal = current.current[id];
    if (!proposal || !proposal.undo.length) return;
    update(id, (item) => ({ ...item, status: ProposalStatus.UNDOING }));
    const failed = await undoChanges(proposal.undo);
    update(id, (item) => ({
      ...item,
      undo: [],
      undoFailed: failed.length,
      status: ProposalStatus.UNDONE,
    }));
    notes.current.push(`[Update] The user undid the changes from "${proposal.summary}".`);
    await refresh();
  };

  const dismiss = (id: string) => {
    const proposal = current.current[id];
    if (!proposal || proposal.status !== ProposalStatus.PENDING) return;
    update(id, (item) => ({ ...item, status: ProposalStatus.DISMISSED }));
    notes.current.push(`[Update] The user dismissed "${proposal.summary}".`);
  };

  const stop = () => {
    running.current?.abort();
    running.current = null;
    chat.current = null;
    setThinking(false);
  };

  const reset = () => {
    stop();
    seenEvents.current.clear();
    notes.current = [];
    setMessages([]);
    setProposals({});
  };

  const prepare = () => void loadChat().catch(() => undefined);

  return {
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
  };
}
