import {
  RiAddLine,
  RiArrowUpLine,
  RiCalendarScheduleLine,
  RiCheckboxCircleFill,
  RiCloseLine,
  RiInbox2Line,
  RiTimeLine,
} from "@remixicon/react";
import {
  AiCard,
  AiCardActions,
  AiCardBody,
  AiCardHeader,
  AiCardMeta,
  AiCardTitle,
} from "@zaped/ui/components/ai-card";
import { Bubble, BubbleContent } from "@zaped/ui/components/bubble";
import { Button } from "@zaped/ui/components/button";
import { ChipSwatch, ChipToken } from "@zaped/ui/components/chip";
import {
  Composer,
  ComposerFooter,
  ComposerHint,
  ComposerHints,
  ComposerInput,
  ComposerPreview,
  type ComposerMark,
} from "@zaped/ui/components/composer";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@zaped/ui/components/input-group";
import { Kbd } from "@zaped/ui/components/kbd";
import { Marker, MarkerContent, MarkerIcon } from "@zaped/ui/components/marker";
import {
  Message,
  MessageAiMark,
  MessageAvatar,
  MessageContent,
} from "@zaped/ui/components/message";
import { PlanDiff, PlanDiffRow, PlanDiffTime } from "@zaped/ui/components/plan-diff";
import { useState } from "react";

import { defineStory, type Args } from "../lib/story";

const tones: Record<string, ComposerMark["tone"]> = {
  "fri 6pm": "date",
  "30m": "date",
  "#home": "tag",
  p1: "priority",
};

function marksFor(text: string): ComposerMark[] {
  return Object.entries(tones).flatMap(([word, tone]) => {
    const start = text.indexOf(word);
    return start < 0 ? [] : [{ start, end: start + word.length, tone }];
  });
}

function QuickAdd() {
  const [value, setValue] = useState("Call mom fri 6pm for 30m #home p1");
  return (
    <Composer className="w-110">
      <ComposerInput
        aria-label="New task"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        marks={marksFor(value)}
      />
      <ComposerFooter>
        <ChipToken>
          <ChipSwatch className="bg-green-base" />
          Home
        </ChipToken>
        <ChipToken>
          <RiCalendarScheduleLine />
          Fri 18:00
        </ChipToken>
        <ChipToken>
          <RiTimeLine />
          30m
        </ChipToken>
        <ChipToken>
          <ChipSwatch className="bg-red-base" />
          P1
        </ChipToken>
        <Button size="xs" className="ml-auto">
          Add
          <Kbd>⏎</Kbd>
        </Button>
      </ComposerFooter>
    </Composer>
  );
}

function AskComposer() {
  return (
    <Composer>
      <ComposerHints>
        <ComposerHint>Find 2 hours for the pitch deck</ComposerHint>
        <ComposerHint>Plan my Friday</ComposerHint>
      </ComposerHints>
      <ComposerFooter>
        <ComposerInput placeholder="Ask zaped…" className="flex-1" />
        <Button size="icon-xs" aria-label="Send">
          <RiArrowUpLine />
        </Button>
      </ComposerFooter>
    </Composer>
  );
}

export const composerStory = defineStory({
  id: "composer",
  title: "Composer",
  group: "Compounds",
  description:
    "The shared input box for quick add and the assistant. Quick add tints the words it understood in place and lists them as chips; the ask composer offers hints above the input. Under the tasks pane's own field, ComposerPreview says where a task will land.",
  args: {
    kind: { control: "select", options: ["quick add", "ask", "pane"], default: "quick add" },
  },
  render: (a) =>
    a.kind === "ask" ? (
      <div className="w-110">
        <AskComposer />
      </div>
    ) : a.kind === "pane" ? (
      <div className="flex w-90 flex-col gap-2">
        <InputGroup size="sm">
          <InputGroupAddon>
            <RiAddLine />
          </InputGroupAddon>
          <InputGroupInput defaultValue="Renew domain tomorrow" aria-label="New task" />
          <InputGroupAddon align="inline-end">
            <Kbd>N</Kbd>
          </InputGroupAddon>
        </InputGroup>
        <ComposerPreview>
          <span>Adds to</span>
          <ChipToken>
            <RiInbox2Line />
            Inbox
          </ChipToken>
          <ChipToken>
            <RiCalendarScheduleLine />
            Tomorrow
          </ChipToken>
        </ComposerPreview>
      </div>
    ) : (
      <QuickAdd />
    ),
  code: () =>
    [
      "<Composer>",
      '  <ComposerInput value={value} onChange={…} marks={[{ start: 9, end: 16, tone: "date" }]} />',
      "  <ComposerFooter>",
      "    <ChipToken><RiHashtag />home</ChipToken>",
      '    <Button size="xs" className="ml-auto">Add<Kbd>⏎</Kbd></Button>',
      "  </ComposerFooter>",
      "</Composer>",
    ].join("\n"),
});

export const aiCardStory = defineStory({
  id: "ai-card",
  title: "AI card",
  group: "Compounds",
  description:
    "A proactive suggestion from the assistant: a purple wash, the AI mark, one sentence of reasoning and two actions. Purple is reserved for the assistant.",
  args: {},
  render: () => (
    <AiCard className="w-90">
      <AiCardHeader>
        <MessageAiMark />
        <AiCardTitle>Suggestion</AiCardTitle>
        <AiCardMeta>just now</AiCardMeta>
      </AiCardHeader>
      <AiCardBody>
        <span className="font-medium text-foreground">Draft pitch deck</span> is due Friday and has
        no time yet. Thursday 14:00–16:00 is your longest free block.
      </AiCardBody>
      <AiCardActions>
        <Button variant="secondary" size="xs">
          Other times
        </Button>
        <Button size="xs" className="ml-auto">
          Block it
        </Button>
      </AiCardActions>
    </AiCard>
  ),
  code: () =>
    [
      "<AiCard>",
      "  <AiCardHeader>",
      "    <MessageAiMark />",
      "    <AiCardTitle>Suggestion</AiCardTitle>",
      "    <AiCardMeta>just now</AiCardMeta>",
      "  </AiCardHeader>",
      "  <AiCardBody>…</AiCardBody>",
      "  <AiCardActions>…</AiCardActions>",
      "</AiCard>",
    ].join("\n"),
});

function Ask({ a }: { a: Args }) {
  return (
    <div className="flex w-110 flex-col overflow-hidden rounded-[20px] bg-popover shadow-md inset-ring inset-ring-border">
      <div className="flex items-center gap-2 px-4 pt-4">
        <MessageAiMark />
        <span className="text-sm font-medium">Ask zaped</span>
        <Button variant="ghost" size="icon-xs" className="ml-auto" aria-label="Close">
          <RiCloseLine />
        </Button>
      </div>
      <div className="flex flex-col gap-5 px-4 py-4">
        <Message align="end">
          <MessageContent>
            <Bubble align="end">
              <BubbleContent>Plan my Friday, I'm wiped after demo day</BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>
        <Message>
          <MessageAvatar>
            <MessageAiMark />
          </MessageAvatar>
          <MessageContent className="gap-3">
            <div className="flex flex-col gap-1.5">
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
            </div>
            {a.diff && (
              <>
                <PlanDiff className="w-full">
                  <PlanDiffRow kind="add">
                    Write launch docs<PlanDiffTime>10:00 – 12:00</PlanDiffTime>
                  </PlanDiffRow>
                  <PlanDiffRow kind="move">
                    Send demo-day agenda<PlanDiffTime>09:00 → 08:45</PlanDiffTime>
                  </PlanDiffRow>
                  <PlanDiffRow kind="remove">
                    <s className="text-subtle-foreground">Inbox zero</s>
                    <PlanDiffTime>moved to Mon</PlanDiffTime>
                  </PlanDiffRow>
                  <PlanDiffRow kind="add">
                    Walk, no phone<PlanDiffTime>16:15 – 17:00</PlanDiffTime>
                  </PlanDiffRow>
                </PlanDiff>
                <div className="flex w-full justify-end gap-2">
                  <Button variant="ghost" size="xs">
                    Edit
                  </Button>
                  <Button variant="secondary" size="xs">
                    Discard
                  </Button>
                  <Button size="xs">Apply 4 changes</Button>
                </div>
              </>
            )}
          </MessageContent>
        </Message>
      </div>
      <div className="px-4 pb-4">
        <AskComposer />
      </div>
    </div>
  );
}

export const askSheetStory = defineStory({
  id: "ask-sheet",
  title: "Ask sheet",
  group: "Compounds",
  description:
    "The assistant sheet above the toolbar: your request, the steps it took, a reviewable plan diff (added, moved, removed) and the composer with hints. All existing parts composed; no new component.",
  args: {
    diff: { control: "boolean", default: true },
  },
  render: (a) => <Ask a={a} />,
  code: () =>
    [
      "<PlanDiff>",
      '  <PlanDiffRow kind="add">Write launch docs<PlanDiffTime>10:00 – 12:00</PlanDiffTime></PlanDiffRow>',
      '  <PlanDiffRow kind="move">Send demo-day agenda<PlanDiffTime>09:00 → 08:45</PlanDiffTime></PlanDiffRow>',
      '  <PlanDiffRow kind="remove"><s>Inbox zero</s><PlanDiffTime>moved to Mon</PlanDiffTime></PlanDiffRow>',
      "</PlanDiff>",
    ].join("\n"),
});
