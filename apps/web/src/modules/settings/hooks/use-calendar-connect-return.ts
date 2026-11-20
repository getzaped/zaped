import { getRouteApi } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { toast } from "sonner";

import { CalendarConnectResult } from "@/constants/calendar";

import { CALENDAR_CONNECT_TOASTS, CALENDAR_COPY } from "../constants";

const route = getRouteApi("/_auth/settings");

export function useCalendarConnectReturn(sync: (id: string) => void) {
  const { calendar, connection } = route.useSearch();
  const navigate = route.useNavigate();
  const handled = useRef(false);

  useEffect(() => {
    if (!calendar || handled.current) return;
    handled.current = true;
    if (calendar === CalendarConnectResult.CONNECTED) {
      toast(CALENDAR_COPY.SYNCING);
      if (connection) sync(connection);
    } else {
      toast.error(CALENDAR_CONNECT_TOASTS[calendar]);
    }
    void navigate({ search: {}, replace: true });
  }, [calendar, connection, navigate, sync]);
}
