import { RiRefreshLine } from "@remixicon/react";
import { NoticeArtAppTile } from "@zaped/ui/components/notice-art";
import {
  NoticeCard,
  NoticeCardAction,
  NoticeCardBody,
  NoticeCardClose,
  NoticeCardDescription,
  NoticeCardScene,
  NoticeCardTitle,
} from "@zaped/ui/components/notice-card";
import { useEffect } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";

import { NOTICE_COPY, NOTICE_LOGO_SRC, NoticeId, UPDATE_CHECK_INTERVAL_MS } from "./constants";
import { showNotice } from "./show-notice";

function UpdateNoticeCard({ onReload, onLater }: { onReload: () => void; onLater: () => void }) {
  return (
    <NoticeCard>
      <NoticeCardScene tone="day">
        <NoticeArtAppTile mark={<img src={NOTICE_LOGO_SRC} alt="" />} badge={<RiRefreshLine />} />
        <NoticeCardClose onClick={onLater} />
      </NoticeCardScene>
      <NoticeCardBody>
        <NoticeCardTitle>{NOTICE_COPY.UPDATE_TITLE}</NoticeCardTitle>
        <NoticeCardDescription>{NOTICE_COPY.UPDATE_BODY}</NoticeCardDescription>
      </NoticeCardBody>
      <NoticeCardAction onClick={onReload}>
        <RiRefreshLine data-icon="inline-start" />
        {NOTICE_COPY.UPDATE_ACTION}
      </NoticeCardAction>
    </NoticeCard>
  );
}

export function UpdateNotice() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      setInterval(() => {
        if (registration.installing || !navigator.onLine) return;
        void registration.update();
      }, UPDATE_CHECK_INTERVAL_MS);
    },
  });

  useEffect(() => {
    if (!needRefresh) return;
    showNotice(NoticeId.UPDATE, (dismiss) => (
      <UpdateNoticeCard
        onReload={() => void updateServiceWorker(true)}
        onLater={() => {
          setNeedRefresh(false);
          dismiss();
        }}
      />
    ));
  }, [needRefresh, setNeedRefresh, updateServiceWorker]);

  return null;
}
