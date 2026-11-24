import { ORPCError } from "@orpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "@zaped/ui/components/sonner";

import { orpc } from "@/shared/lib/orpc";

import { CALENDAR_EVENT_COPY, INTEGRATIONS_PATH } from "../constants";
import type { CalendarEvent, TimedCalendarEvent } from "../types";

const SHOWN_ERRORS = new Set([
  "CONFLICT",
  "FORBIDDEN",
  "NOT_FOUND",
  "TOO_MANY_REQUESTS",
  "PRECONDITION_FAILED",
]);

export function useCalendarEventActions() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const refetch = () => queryClient.invalidateQueries({ queryKey: orpc.calendar.key() });

  const toastError = (error: unknown, fallback: string) => {
    if (!(error instanceof ORPCError) || !SHOWN_ERRORS.has(error.code)) {
      toast.error(fallback);
      return;
    }
    if (error.code === "PRECONDITION_FAILED") {
      toast.error(error.message, {
        action: {
          label: CALENDAR_EVENT_COPY.OPEN_SETTINGS,
          onClick: () => navigate({ to: INTEGRATIONS_PATH }),
        },
      });
      return;
    }
    toast.error(error.message);
  };

  const create = useMutation(
    orpc.calendarEvent.create.mutationOptions({
      onSuccess: refetch,
      onError: (error) => toastError(error, CALENDAR_EVENT_COPY.CREATE_FAILED),
    }),
  );

  const update = useMutation(
    orpc.calendarEvent.update.mutationOptions({
      onSuccess: refetch,
      onError: (error) => {
        toastError(error, CALENDAR_EVENT_COPY.UPDATE_FAILED);
        return refetch();
      },
    }),
  );

  const eventsKey = orpc.calendar.getEvents.key();

  const remove = useMutation(
    orpc.calendarEvent.delete.mutationOptions({
      onMutate: async ({ id }) => {
        await queryClient.cancelQueries({ queryKey: eventsKey });
        const previous = queryClient.getQueriesData<CalendarEvent[]>({ queryKey: eventsKey });
        queryClient.setQueriesData<CalendarEvent[]>({ queryKey: eventsKey }, (events) =>
          events?.filter((event) => event.id !== id),
        );
        return { previous };
      },
      onError: (error, _input, context) => {
        for (const [key, events] of context?.previous ?? []) queryClient.setQueryData(key, events);
        toastError(error, CALENDAR_EVENT_COPY.DELETE_FAILED);
      },
      onSettled: refetch,
    }),
  );

  const move = useMutation(
    orpc.calendarEvent.update.mutationOptions({
      onMutate: async ({ id, times }) => {
        await queryClient.cancelQueries({ queryKey: eventsKey });
        const previous = queryClient.getQueriesData<CalendarEvent[]>({ queryKey: eventsKey });
        const startsAt = times && "startsAt" in times ? times.startsAt : null;
        const endsAt = times && "endsAt" in times ? times.endsAt : null;
        if (startsAt instanceof Date && endsAt instanceof Date) {
          queryClient.setQueriesData<CalendarEvent[]>({ queryKey: eventsKey }, (events) =>
            events?.map((event) => (event.id === id ? { ...event, startsAt, endsAt } : event)),
          );
        }
        return { previous };
      },
      onError: (error, _input, context) => {
        for (const [key, events] of context?.previous ?? []) queryClient.setQueryData(key, events);
        toastError(error, CALENDAR_EVENT_COPY.UPDATE_FAILED);
      },
      onSettled: refetch,
    }),
  );

  const respond = useMutation(
    orpc.calendarEvent.respond.mutationOptions({
      onMutate: async ({ id, response }) => {
        await queryClient.cancelQueries({ queryKey: eventsKey });
        const previous = queryClient.getQueriesData<CalendarEvent[]>({ queryKey: eventsKey });
        queryClient.setQueriesData<CalendarEvent[]>({ queryKey: eventsKey }, (events) =>
          events?.map((event) =>
            event.id === id
              ? {
                  ...event,
                  responseStatus: response,
                  attendees: event.attendees.map((guest) =>
                    guest.isSelf ? { ...guest, responseStatus: response } : guest,
                  ),
                }
              : event,
          ),
        );
        return { previous };
      },
      onError: (error, _input, context) => {
        for (const [key, events] of context?.previous ?? []) queryClient.setQueryData(key, events);
        toastError(error, CALENDAR_EVENT_COPY.RESPOND_FAILED);
      },
      onSettled: refetch,
    }),
  );

  const moveEvent = (event: TimedCalendarEvent, startsAt: Date, endsAt: Date) =>
    move.mutate({
      id: event.id,
      times: {
        startsAt,
        endsAt,
        timeZone: event.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
    });

  return {
    create: create.mutateAsync,
    move: moveEvent,
    respond: respond.mutate,
    update: update.mutateAsync,
    remove: remove.mutate,
    toastError,
    refetch,
  };
}
