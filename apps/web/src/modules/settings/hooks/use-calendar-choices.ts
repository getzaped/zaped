import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@zaped/ui/components/sonner";

import { orpc } from "@/shared/lib/orpc";

import { CALENDAR_COPY } from "../constants";
import type { Connection } from "./use-calendar-connections";

export type CalendarEntry = Connection["calendars"][number];

export function useCalendarChoices() {
  const queryClient = useQueryClient();
  const connectionsKey = orpc.calendar.getConnections.queryKey();

  const changeCalendars = async (change: (calendar: CalendarEntry) => CalendarEntry) => {
    await queryClient.cancelQueries({ queryKey: connectionsKey });
    const previous = queryClient.getQueryData<Connection[]>(connectionsKey);
    queryClient.setQueryData<Connection[]>(connectionsKey, (connections) =>
      connections?.map((connection) => ({
        ...connection,
        calendars: connection.calendars.map(change),
      })),
    );
    return { previous };
  };

  const restore = (previous: Connection[] | undefined) =>
    queryClient.setQueryData(connectionsKey, previous);

  const refetch = () => queryClient.invalidateQueries({ queryKey: orpc.calendar.key() });

  const visibility = useMutation(
    orpc.calendar.setVisibility.mutationOptions({
      onMutate: ({ calendarId, isVisible }) =>
        changeCalendars((calendar) =>
          calendar.id === calendarId ? { ...calendar, isVisible } : calendar,
        ),
      onError: (_error, _input, context) => {
        restore(context?.previous);
        toast.error(CALENDAR_COPY.VISIBILITY_FAILED);
      },
      onSettled: refetch,
    }),
  );

  const defaultCalendar = useMutation(
    orpc.calendar.setDefault.mutationOptions({
      onMutate: ({ calendarId }) =>
        changeCalendars((calendar) => ({ ...calendar, isDefault: calendar.id === calendarId })),
      onError: (_error, _input, context) => {
        restore(context?.previous);
        toast.error(CALENDAR_COPY.DEFAULT_FAILED);
      },
      onSettled: refetch,
    }),
  );

  return {
    setVisibility: (calendarId: string, isVisible: boolean) =>
      visibility.mutate({ calendarId, isVisible }),
    setDefault: (calendar: CalendarEntry) =>
      defaultCalendar.mutate(
        { calendarId: calendar.id },
        { onSuccess: () => toast.success(CALENDAR_COPY.DEFAULT_CHANGED(calendar.name)) },
      ),
  };
}
