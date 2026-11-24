import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@zaped/ui/components/sonner";

import { CalendarConnectionStatus } from "@/constants/calendar";
import { orpc, type client } from "@/shared/lib/orpc";

import { CALENDAR_COPY, CALENDAR_POLLING, CALENDAR_SYNC_TOASTS } from "../constants";

export type Connection = Awaited<ReturnType<typeof client.calendar.getConnections>>[number];

const awaitingFirstSync = (connections: Connection[] = []) =>
  connections.some(
    (connection) =>
      connection.status === CalendarConnectionStatus.ACTIVE && connection.lastSyncedAt === null,
  );

export function useCalendarConnections() {
  const queryClient = useQueryClient();
  const refetch = () => queryClient.invalidateQueries({ queryKey: orpc.calendar.key() });

  const query = useQuery(
    orpc.calendar.getConnections.queryOptions({
      refetchInterval: ({ state }) =>
        awaitingFirstSync(state.data) ? CALENDAR_POLLING.FIRST_SYNC_MS : false,
    }),
  );

  const connect = useMutation(
    orpc.calendarConnection.connect.mutationOptions({
      onSuccess: ({ url }) => window.location.assign(url),
      onError: () => toast.error(CALENDAR_COPY.CONNECT_FAILED),
    }),
  );

  const sync = useMutation(
    orpc.calendarConnection.sync.mutationOptions({
      onSuccess: ({ outcome }) => {
        const { tone, message } = CALENDAR_SYNC_TOASTS[outcome];
        toast[tone](message);
      },
      onError: () => toast.error(CALENDAR_COPY.SYNC_FAILED),
      onSettled: refetch,
    }),
  );

  const disconnect = useMutation(
    orpc.calendarConnection.disconnect.mutationOptions({
      onSuccess: ({ revoked }) =>
        revoked
          ? toast.success(CALENDAR_COPY.DISCONNECTED)
          : toast.warning(CALENDAR_COPY.DISCONNECTED_NOT_REVOKED),
      onError: () => toast.error(CALENDAR_COPY.DISCONNECT_FAILED),
      onSettled: refetch,
    }),
  );

  return {
    connections: query.data ?? [],
    isLoading: query.isPending,
    connect: () => connect.mutate({}),
    isConnecting: connect.isPending,
    sync: (id: string) => sync.mutate({ id }),
    syncingId: sync.isPending ? sync.variables?.id : undefined,
    disconnect: (id: string) => disconnect.mutateAsync({ id }),
  };
}
