import { RiAddLine, RiGoogleFill, RiRefreshLine } from "@remixicon/react";
import { Badge } from "@zaped/ui/components/badge";
import { Button } from "@zaped/ui/components/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@zaped/ui/components/dialog";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@zaped/ui/components/item";
import { SectionHeader, SectionHeaderTitle } from "@zaped/ui/components/section-header";
import { Spinner } from "@zaped/ui/components/spinner";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";

import { CalendarConnectionStatus } from "@/constants/calendar";
import type { client } from "@/shared/lib/orpc";

import { CALENDAR_COPY } from "../constants";
import { useCalendarConnectReturn } from "../hooks/use-calendar-connect-return";
import { useCalendarConnections } from "../hooks/use-calendar-connections";

type Connection = Awaited<ReturnType<typeof client.calendar.getConnections>>[number];

function syncedLabel(lastSyncedAt: Date | null) {
  if (!lastSyncedAt) return CALENDAR_COPY.NOT_SYNCED;
  return `${CALENDAR_COPY.SYNCED_AGO} ${formatDistanceToNow(lastSyncedAt, { addSuffix: true })}`;
}

function DisconnectDialog({
  email,
  onConfirm,
}: {
  email: string;
  onConfirm: () => Promise<unknown>;
}) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const confirm = async () => {
    setPending(true);
    await onConfirm().catch(() => undefined);
    setPending(false);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button variant="ghost" color="destructive" size="sm" onClick={() => setOpen(true)}>
        {CALENDAR_COPY.DISCONNECT}
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{CALENDAR_COPY.DISCONNECT_TITLE}</DialogTitle>
          <DialogDescription>{email}</DialogDescription>
        </DialogHeader>
        <DialogBody>{CALENDAR_COPY.DISCONNECT_BODY}</DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>{CALENDAR_COPY.CANCEL}</DialogClose>
          <Button color="destructive" disabled={pending} onClick={confirm}>
            {pending && <Spinner />}
            {CALENDAR_COPY.DISCONNECT}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ConnectionRow({
  connection,
  syncing,
  isConnecting,
  onSync,
  onReconnect,
  onDisconnect,
}: {
  connection: Connection;
  syncing: boolean;
  isConnecting: boolean;
  onSync: () => void;
  onReconnect: () => void;
  onDisconnect: () => Promise<unknown>;
}) {
  const needsReconnect = connection.status === CalendarConnectionStatus.ERROR;

  return (
    <Item variant="outline">
      <ItemMedia>
        <RiGoogleFill className="size-5 text-muted-foreground" />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>
          {connection.email}
          <Badge color={needsReconnect ? "red" : "green"} variant="secondary">
            {needsReconnect ? CALENDAR_COPY.NEEDS_RECONNECT : CALENDAR_COPY.ACTIVE}
          </Badge>
        </ItemTitle>
        <ItemDescription>
          {syncedLabel(connection.lastSyncedAt)} ·{" "}
          {CALENDAR_COPY.CALENDARS(connection.calendars.length)}
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        {needsReconnect ? (
          <Button variant="outline" size="sm" disabled={isConnecting} onClick={onReconnect}>
            {CALENDAR_COPY.RECONNECT}
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled={syncing} onClick={onSync}>
            {syncing ? <Spinner /> : <RiRefreshLine />}
            {CALENDAR_COPY.SYNC}
          </Button>
        )}
        <DisconnectDialog email={connection.email} onConfirm={onDisconnect} />
      </ItemActions>
    </Item>
  );
}

export function CalendarConnections() {
  const { connections, isLoading, connect, isConnecting, sync, syncingId, disconnect } =
    useCalendarConnections();
  useCalendarConnectReturn(sync);

  return (
    <section className="flex flex-col gap-1">
      <SectionHeader>
        <SectionHeaderTitle>{CALENDAR_COPY.TITLE}</SectionHeaderTitle>
      </SectionHeader>
      <p className="text-xs text-muted-foreground">{CALENDAR_COPY.HINT}</p>
      <div className="flex flex-col gap-3 pt-3">
        {isLoading ? (
          <Spinner />
        ) : (
          <>
            {connections.length === 0 && (
              <p className="text-sm text-muted-foreground">{CALENDAR_COPY.EMPTY}</p>
            )}
            <ItemGroup className="gap-2">
              {connections.map((connection) => (
                <ConnectionRow
                  key={connection.id}
                  connection={connection}
                  syncing={syncingId === connection.id}
                  isConnecting={isConnecting}
                  onSync={() => sync(connection.id)}
                  onReconnect={connect}
                  onDisconnect={() => disconnect(connection.id)}
                />
              ))}
            </ItemGroup>
            <div>
              <Button variant="outline" size="sm" disabled={isConnecting} onClick={connect}>
                {isConnecting ? <Spinner /> : <RiAddLine />}
                {connections.length === 0 ? CALENDAR_COPY.CONNECT : CALENDAR_COPY.CONNECT_ANOTHER}
              </Button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
