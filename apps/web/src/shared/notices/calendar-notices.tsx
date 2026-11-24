import { RiLinkM, RiRefreshLine } from "@remixicon/react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { NoticeArtFlipBoard } from "@zaped/ui/components/notice-art";
import {
  NoticeCard,
  NoticeCardAction,
  NoticeCardBody,
  NoticeCardClose,
  NoticeCardDescription,
  NoticeCardScene,
  NoticeCardTitle,
} from "@zaped/ui/components/notice-card";
import { toast } from "@zaped/ui/components/sonner";
import { format } from "date-fns";
import { useEffect, useRef, type ReactNode } from "react";

import { CalendarConnectionStatus } from "@/constants/calendar";
import { ONBOARDING_PATH } from "@/modules/onboarding";
import { SETTINGS_PATHS } from "@/modules/settings";
import { orpc } from "@/shared/lib/orpc";

import { NOTICE_COPY, NoticeId, syncPausedNoticeId } from "./constants";
import { hideNotice, isNoticeDismissed, rememberNoticeDismissed, showNotice } from "./show-notice";

const SUPPRESSED_PATHS: ReadonlySet<string> = new Set([
  ONBOARDING_PATH,
  SETTINGS_PATHS.INTEGRATIONS,
]);

function CalendarNoticeCard({
  overcast = false,
  art,
  title,
  body,
  action,
  actionIcon,
  onAction,
  onClose,
}: {
  overcast?: boolean;
  art: ReactNode;
  title: string;
  body: string;
  action: string;
  actionIcon: ReactNode;
  onAction: () => void;
  onClose: () => void;
}) {
  return (
    <NoticeCard>
      <NoticeCardScene tone={overcast ? "overcast" : "day"}>
        {art}
        <NoticeCardClose onClick={onClose} />
      </NoticeCardScene>
      <NoticeCardBody>
        <NoticeCardTitle>{title}</NoticeCardTitle>
        <NoticeCardDescription>{body}</NoticeCardDescription>
      </NoticeCardBody>
      <NoticeCardAction onClick={onAction}>
        {actionIcon}
        {action}
      </NoticeCardAction>
    </NoticeCard>
  );
}

export function CalendarNotices() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { data: connections, isSuccess } = useQuery(orpc.calendar.getConnections.queryOptions());
  const connect = useMutation(
    orpc.calendarConnection.connect.mutationOptions({
      onSuccess: ({ url }) => window.location.assign(url),
      onError: () => toast.error(NOTICE_COPY.CONNECT_FAILED),
    }),
  );
  const shownSyncIds = useRef(new Set<string>());
  const suppressed = SUPPRESSED_PATHS.has(pathname);
  const noCalendar = isSuccess && connections.length === 0;
  const paused = (connections ?? []).filter(
    (connection) => connection.status === CalendarConnectionStatus.ERROR,
  );
  const pausedKey = paused.map((connection) => connection.id).join(",");

  useEffect(() => {
    if (!noCalendar || suppressed || isNoticeDismissed(NoticeId.NO_CALENDAR)) {
      hideNotice(NoticeId.NO_CALENDAR);
      return;
    }
    const today = new Date();
    showNotice(NoticeId.NO_CALENDAR, (dismiss) => (
      <CalendarNoticeCard
        art={
          <NoticeArtFlipBoard cells={[format(today, "MMM").toUpperCase(), format(today, "d")]} />
        }
        title={NOTICE_COPY.NO_CALENDAR_TITLE}
        body={NOTICE_COPY.NO_CALENDAR_BODY}
        action={NOTICE_COPY.NO_CALENDAR_ACTION}
        actionIcon={<RiLinkM data-icon="inline-start" />}
        onAction={() => {
          dismiss();
          void navigate({ to: SETTINGS_PATHS.INTEGRATIONS });
        }}
        onClose={() => {
          rememberNoticeDismissed(NoticeId.NO_CALENDAR);
          dismiss();
        }}
      />
    ));
  }, [noCalendar, suppressed, navigate]);

  useEffect(() => {
    const visible = new Set<string>();
    for (const connection of paused) {
      const id = syncPausedNoticeId(connection.id);
      if (suppressed || isNoticeDismissed(id)) continue;
      visible.add(id);
      showNotice(id, (dismiss) => (
        <CalendarNoticeCard
          overcast
          art={<NoticeArtFlipBoard cells={[...NOTICE_COPY.SYNC_PAUSED_BOARD]} tone="warning" />}
          title={NOTICE_COPY.SYNC_PAUSED_TITLE}
          body={NOTICE_COPY.SYNC_PAUSED_BODY(connection.email)}
          action={NOTICE_COPY.SYNC_PAUSED_ACTION}
          actionIcon={<RiRefreshLine data-icon="inline-start" />}
          onAction={() => connect.mutate({})}
          onClose={() => {
            rememberNoticeDismissed(id);
            dismiss();
          }}
        />
      ));
    }
    for (const id of shownSyncIds.current) if (!visible.has(id)) hideNotice(id);
    shownSyncIds.current = visible;
  }, [pausedKey, suppressed]);

  useEffect(
    () => () => {
      hideNotice(NoticeId.NO_CALENDAR);
      for (const id of shownSyncIds.current) hideNotice(id);
    },
    [],
  );

  return null;
}
