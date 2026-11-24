import { RiCalendar2Line } from "@remixicon/react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@zaped/ui/components/button";
import { Spinner } from "@zaped/ui/components/spinner";
import { toast } from "@zaped/ui/components/sonner";

import { orpc } from "@/shared/lib/orpc";

import { CALENDAR_EVENT_COPY } from "../constants";

export function ConnectCalendarCard({ onClose }: { onClose: () => void }) {
  const connect = useMutation(
    orpc.calendarConnection.connect.mutationOptions({
      onSuccess: ({ url }) => window.location.assign(url),
      onError: () => toast.error(CALENDAR_EVENT_COPY.CONNECT_FAILED),
    }),
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
          <RiCalendar2Line className="size-5" />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-sm font-medium text-foreground">{CALENDAR_EVENT_COPY.CONNECT_TITLE}</p>
          <p className="text-[13px] text-muted-foreground">{CALENDAR_EVENT_COPY.CONNECT_BODY}</p>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={onClose}>
          {CALENDAR_EVENT_COPY.NOT_NOW}
        </Button>
        <Button size="sm" autoFocus disabled={connect.isPending} onClick={() => connect.mutate({})}>
          {connect.isPending && <Spinner data-icon="inline-start" />}
          {CALENDAR_EVENT_COPY.CONNECT_ACTION}
        </Button>
      </div>
    </div>
  );
}
