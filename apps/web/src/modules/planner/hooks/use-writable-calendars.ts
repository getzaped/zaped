import { useQuery } from "@tanstack/react-query";

import { WRITABLE_CALENDAR_ROLES } from "@/constants/calendar";
import { orpc } from "@/shared/lib/orpc";

export type WritableGroup = {
  id: string;
  email: string;
  calendars: { id: string; name: string; color: string; isDefault: boolean }[];
};

export function useWritableCalendars() {
  const { data: connections = [], isPending } = useQuery(
    orpc.calendar.getConnections.queryOptions(),
  );
  const groups: WritableGroup[] = connections
    .map((connection) => ({
      id: connection.id,
      email: connection.email,
      calendars: connection.calendars.filter((calendar) =>
        WRITABLE_CALENDAR_ROLES.has(calendar.accessRole),
      ),
    }))
    .filter((group) => group.calendars.length > 0);
  return { groups, isPending, isEmpty: !isPending && groups.length === 0 };
}
