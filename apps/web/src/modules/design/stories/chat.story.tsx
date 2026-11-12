import { RiCheckboxCircleFill, RiFileTextLine, RiTimeLine } from "@remixicon/react";
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@zaped/ui/components/attachment";
import { Bubble, BubbleContent } from "@zaped/ui/components/bubble";
import { Marker, MarkerContent, MarkerIcon } from "@zaped/ui/components/marker";
import {
  Message,
  MessageAiMark,
  MessageAvatar,
  MessageContent,
} from "@zaped/ui/components/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@zaped/ui/components/message-scroller";
import { Spinner } from "@zaped/ui/components/spinner";
import type { ReactNode } from "react";

import { defineStory, type Args } from "../lib/story";

type BubbleVariant = NonNullable<Parameters<typeof Bubble>[0]["variant"]>;

function Bot({ children }: { children: ReactNode }) {
  return (
    <Message>
      <MessageAvatar>
        <MessageAiMark />
      </MessageAvatar>
      <MessageContent>
        <Bubble variant="ghost">
          <BubbleContent>{children}</BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  );
}

function Me({ a, children }: { a: Args; children: ReactNode }) {
  return (
    <Message align="end">
      <MessageContent>
        <Bubble variant={a.variant as BubbleVariant} align="end">
          <BubbleContent>{children}</BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  );
}

const states = {
  done: "PDF · 240 KB",
  uploading: "Uploading…",
  error: "Upload failed",
} as const;

export const chatStory = defineStory({
  id: "chat",
  title: "Chat",
  group: "Primitives",
  description:
    "shadcn's chat parts: Message, Bubble, Marker, Attachment and MessageScroller, laid out as the assistant sheet. Your messages are dark bubbles on the right; replies are plain text beside the AI mark.",
  args: {
    variant: {
      control: "select",
      options: ["default", "secondary", "tinted", "outline"],
      default: "default",
    },
    attachment: { control: "select", options: ["done", "uploading", "error"], default: "done" },
  },
  render: (a) => {
    const state = a.attachment as keyof typeof states;
    return (
      <div className="flex h-120 w-110 flex-col overflow-hidden rounded-[20px] bg-background shadow-md inset-ring inset-ring-border">
        <MessageScrollerProvider>
          <MessageScroller>
            <MessageScrollerViewport>
              <MessageScrollerContent>
                <MessageScrollerItem>
                  <Bot>
                    Morning, Alex. You have <b className="font-medium">3 meetings</b> and{" "}
                    <b className="font-medium">4 tasks</b> today. The pitch deck is the only P1
                    without a time.
                  </Bot>
                </MessageScrollerItem>
                <MessageScrollerItem>
                  <Me a={a}>Find me 90 minutes for the pitch deck before Friday.</Me>
                </MessageScrollerItem>
                <MessageScrollerItem>
                  <Bot>Thursday 14:00–15:30 is free and right after your design review.</Bot>
                </MessageScrollerItem>
                <MessageScrollerItem>
                  <Marker>
                    <MarkerIcon>
                      <RiTimeLine />
                    </MarkerIcon>
                    <MarkerContent>Moved Pitch deck to Thu 14:00</MarkerContent>
                  </Marker>
                </MessageScrollerItem>
                <MessageScrollerItem>
                  <Message align="end">
                    <MessageContent>
                      <Attachment state={state}>
                        <AttachmentMedia>
                          {state === "uploading" ? <Spinner /> : <RiFileTextLine />}
                        </AttachmentMedia>
                        <AttachmentContent>
                          <AttachmentTitle>pitch-notes.pdf</AttachmentTitle>
                          <AttachmentDescription>{states[state]}</AttachmentDescription>
                        </AttachmentContent>
                      </Attachment>
                      <Bubble variant={a.variant as BubbleVariant} align="end">
                        <BubbleContent>Use these notes for the outline.</BubbleContent>
                      </Bubble>
                    </MessageContent>
                  </Message>
                </MessageScrollerItem>
                <MessageScrollerItem>
                  <Bot>Got it. I'll draft the outline from page 2 onwards.</Bot>
                </MessageScrollerItem>
                <MessageScrollerItem className="flex flex-col gap-1.5 pl-8.5">
                  {[
                    "Read Friday: 4 events, 2 tasks due",
                    "Kept the afternoon after Demo day light",
                  ].map((step) => (
                    <Marker key={step} className="text-muted-foreground">
                      <MarkerIcon>
                        <RiCheckboxCircleFill className="text-green-base" />
                      </MarkerIcon>
                      <MarkerContent>{step}</MarkerContent>
                    </Marker>
                  ))}
                </MessageScrollerItem>
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </MessageScrollerProvider>
      </div>
    );
  },
  code: () =>
    [
      "<Message>",
      "  <MessageAvatar><MessageAiMark /></MessageAvatar>",
      "  <MessageContent>",
      '    <Bubble variant="ghost"><BubbleContent>Morning, Alex…</BubbleContent></Bubble>',
      "  </MessageContent>",
      "</Message>",
      '<Message align="end">',
      "  <MessageContent>",
      '    <Bubble align="end"><BubbleContent>Find me 90 minutes…</BubbleContent></Bubble>',
      "  </MessageContent>",
      "</Message>",
    ].join("\n"),
});

export const bubbleStory = defineStory({
  id: "bubble",
  title: "Bubble",
  group: "Primitives",
  description:
    "Bubble variants. The content reads the bubble's variant and side, so the tail corner sits on the speaker's side.",
  args: {
    variant: {
      control: "select",
      options: ["default", "secondary", "tinted", "outline", "ghost", "destructive"],
      default: "default",
    },
    align: { control: "select", options: ["start", "end"], default: "end" },
  },
  render: (a) => (
    <div className="flex w-72 flex-col">
      <Bubble variant={a.variant as BubbleVariant} align={a.align as "start" | "end"}>
        <BubbleContent>Find me 90 minutes before Friday.</BubbleContent>
      </Bubble>
    </div>
  ),
  code: (a) =>
    `<Bubble${a.variant !== "default" ? ` variant="${a.variant}"` : ""}${a.align !== "start" ? ` align="${a.align}"` : ""}>\n  <BubbleContent>Find me 90 minutes before Friday.</BubbleContent>\n</Bubble>`,
  matrix: { rows: "variant", cols: "align" },
});
