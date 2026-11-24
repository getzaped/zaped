import { RiLinkM, RiRefreshLine } from "@remixicon/react";
import { NoticeArtAppTile, NoticeArtFlipBoard } from "@zaped/ui/components/notice-art";
import {
  NoticeCard,
  NoticeCardAction,
  NoticeCardBody,
  NoticeCardClose,
  NoticeCardDescription,
  NoticeCardScene,
  NoticeCardTitle,
} from "@zaped/ui/components/notice-card";

import { defineStory } from "../lib/story";

const variants = {
  update: {
    tone: "day",
    art: <NoticeArtAppTile mark={<img src="/logo.png" alt="" />} badge={<RiRefreshLine />} />,
    title: "A new version is ready",
    body: "Reload to get the latest zaped. It only takes a second.",
    icon: <RiRefreshLine data-icon="inline-start" />,
    action: "Reload now",
  },
  "no-calendar": {
    tone: "day",
    art: <NoticeArtFlipBoard cells={["NOV", "25"]} />,
    title: "No calendar connected",
    body: "Connect your calendar to sync your schedule automatically.",
    icon: <RiLinkM data-icon="inline-start" />,
    action: "Go to Integrations",
  },
  "sync-paused": {
    tone: "overcast",
    art: <NoticeArtFlipBoard cells={["SYNC", "!"]} tone="warning" />,
    title: "Calendar sync paused",
    body: "Google Calendar needs you to sign in again to keep events up to date.",
    icon: <RiRefreshLine data-icon="inline-start" />,
    action: "Reconnect",
  },
} as const;

type Variant = keyof typeof variants;

export const noticeCardStory = defineStory({
  id: "notice-card",
  title: "Notice card",
  group: "Compounds",
  description:
    "An illustrated toast for moments that need attention: a sky scene with one illustration, a title, a description and a full-width action. Shown through Sonner with toast.custom.",
  args: {
    variant: { control: "select", options: Object.keys(variants), default: "update" },
  },
  render: (a) => {
    const v = variants[a.variant as Variant];
    return (
      <NoticeCard className="mx-auto">
        <NoticeCardScene tone={v.tone}>
          {v.art}
          <NoticeCardClose />
        </NoticeCardScene>
        <NoticeCardBody>
          <NoticeCardTitle>{v.title}</NoticeCardTitle>
          <NoticeCardDescription>{v.body}</NoticeCardDescription>
        </NoticeCardBody>
        <NoticeCardAction>
          {v.icon}
          {v.action}
        </NoticeCardAction>
      </NoticeCard>
    );
  },
  code: (a) =>
    [
      "<NoticeCard>",
      `  <NoticeCardScene tone="${variants[a.variant as Variant].tone}">`,
      "    {art}",
      "    <NoticeCardClose onClick={onClose} />",
      "  </NoticeCardScene>",
      "  <NoticeCardBody>",
      `    <NoticeCardTitle>${variants[a.variant as Variant].title}</NoticeCardTitle>`,
      "    <NoticeCardDescription>…</NoticeCardDescription>",
      "  </NoticeCardBody>",
      `  <NoticeCardAction onClick={onAction}>${variants[a.variant as Variant].action}</NoticeCardAction>`,
      "</NoticeCard>",
    ].join("\n"),
});
