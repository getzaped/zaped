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
import { SectionHeader, SectionHeaderTitle } from "@zaped/ui/components/section-header";
import { Spinner } from "@zaped/ui/components/spinner";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";

import { CalendarConnectionStatus } from "@/constants/calendar";

import { CALENDAR_COPY } from "../constants";
import { useCalendarChoices, type CalendarEntry } from "../hooks/use-calendar-choices";
import { useCalendarConnectReturn } from "../hooks/use-calendar-connect-return";
import { useCalendarConnections, type Connection } from "../hooks/use-calendar-connections";
import { CalendarList, listedCalendars } from "./calendar-list";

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
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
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
            {pending && <Spinner data-icon="inline-start" />}
            {CALENDAR_COPY.DISCONNECT}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ConnectionCard({
  connection,
  syncing,
  isConnecting,
  onSync,
  onReconnect,
  onDisconnect,
  onVisibleChange,
  onMakeDefault,
}: {
  connection: Connection;
  syncing: boolean;
  isConnecting: boolean;
  onSync: () => void;
  onReconnect: () => void;
  onDisconnect: () => Promise<unknown>;
  onVisibleChange: (calendar: CalendarEntry, isVisible: boolean) => void;
  onMakeDefault: (calendar: CalendarEntry) => void;
}) {
  const needsReconnect = connection.status === CalendarConnectionStatus.ERROR;
  const calendars = listedCalendars(connection);

  return (
    <li className="rounded-md inset-ring inset-ring-border">
      <div className="flex items-center gap-3 p-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted">
          <RiGoogleFill className="size-4.5 text-muted-foreground" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate text-sm font-medium">{connection.email}</span>
            <Badge color={needsReconnect ? "red" : "green"} variant="secondary">
              {needsReconnect ? CALENDAR_COPY.NEEDS_RECONNECT : CALENDAR_COPY.ACTIVE}
            </Badge>
          </div>
          <p className="truncate text-xs text-muted-foreground">
            {syncedLabel(connection.lastSyncedAt)} · {CALENDAR_COPY.CALENDARS(calendars.length)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {needsReconnect ? (
            <Button variant="outline" size="sm" disabled={isConnecting} onClick={onReconnect}>
              {CALENDAR_COPY.RECONNECT}
            </Button>
          ) : (
            <Button variant="outline" size="sm" disabled={syncing} onClick={onSync}>
              {syncing ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <RiRefreshLine data-icon="inline-start" />
              )}
              {CALENDAR_COPY.SYNC}
            </Button>
          )}
          <DisconnectDialog email={connection.email} onConfirm={onDisconnect} />
        </div>
      </div>
      {calendars.length > 0 && (
        <CalendarList
          calendars={calendars}
          onVisibleChange={onVisibleChange}
          onMakeDefault={onMakeDefault}
        />
      )}
    </li>
  );
}

export function CalendarConnections() {
  const { connections, isLoading, connect, isConnecting, sync, syncingId, disconnect } =
    useCalendarConnections();
  const { setVisibility, setDefault } = useCalendarChoices();
  useCalendarConnectReturn();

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
            <ul className="flex flex-col gap-3">
              {connections.map((connection) => (
                <ConnectionCard
                  key={connection.id}
                  connection={connection}
                  syncing={syncingId === connection.id}
                  isConnecting={isConnecting}
                  onSync={() => sync(connection.id)}
                  onReconnect={connect}
                  onDisconnect={() => disconnect(connection.id)}
                  onVisibleChange={(calendar, isVisible) => setVisibility(calendar.id, isVisible)}
                  onMakeDefault={setDefault}
                />
              ))}
            </ul>
            <div>
              <Button
                variant={connections.length === 0 ? "default" : "outline"}
                size="sm"
                disabled={isConnecting}
                onClick={connect}
              >
                {isConnecting ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <RiAddLine data-icon="inline-start" />
                )}
                {connections.length === 0 ? CALENDAR_COPY.CONNECT : CALENDAR_COPY.CONNECT_ANOTHER}
              </Button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
