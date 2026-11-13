import { RiCalendarCheckLine, RiInbox2Line, RiMore2Fill } from "@remixicon/react";
import { Button } from "@zaped/ui/components/button";
import { DragChip, DragChipLabel } from "@zaped/ui/components/drag-chip";
import { EventBlockDot } from "@zaped/ui/components/event-block";
import {
  TaskGroup,
  TaskGroupCount,
  TaskGroupHeader,
  TaskGroupLabel,
  TaskRow,
  TaskRowActions,
  TaskRowCheck,
  TaskRowContent,
  TaskRowFlag,
  TaskRowGrip,
  TaskRowMeta,
  TaskRowTitle,
  TaskRowWhen,
} from "@zaped/ui/components/task-row";

import { defineStory, type Args } from "../lib/story";

const lists = {
  Work: "var(--color-blue-500)",
  Meetings: "var(--color-orange-500)",
  Personal: "var(--color-pink-500)",
  Inbox: undefined,
} as const;

type Task = {
  title: string;
  list: keyof typeof lists;
  when?: string;
  scheduled?: boolean;
  p1?: boolean;
  done?: boolean;
};

const groups: { label: string; tone?: "overdue"; icon?: "inbox"; tasks: Task[] }[] = [
  {
    label: "Overdue",
    tone: "overdue",
    tasks: [{ title: "Send invoice to Acme", list: "Work", when: "Yesterday", p1: true }],
  },
  {
    label: "Today",
    tasks: [
      { title: "Pitch deck", list: "Work", when: "Thu 14:00", scheduled: true },
      { title: "Reply to design feedback on the onboarding flow", list: "Meetings", when: "10:00" },
      { title: "Water the plants", list: "Personal", done: true },
    ],
  },
  { label: "Inbox", icon: "inbox", tasks: [{ title: "Renew domain", list: "Inbox" }] },
];

function Row({ task, a, first }: { task: Task; a: Args; first: boolean }) {
  const done = task.done || (a.state === "done" && first);
  return (
    <TaskRow
      layout={a.layout as "stacked" | "inline"}
      done={done}
      scheduled={task.scheduled}
      dragging={a.state === "dragging" && first}
    >
      <TaskRowGrip aria-label={`Move ${task.title}`} />
      <TaskRowCheck
        color={lists[task.list]}
        defaultChecked={done}
        aria-label={`Complete ${task.title}`}
      />
      <TaskRowContent>
        <TaskRowTitle>
          {task.title}
          {task.p1 && <TaskRowFlag />}
        </TaskRowTitle>
        <TaskRowMeta>
          {task.when && (
            <TaskRowWhen>
              {task.scheduled && <RiCalendarCheckLine />}
              {task.when}
            </TaskRowWhen>
          )}
        </TaskRowMeta>
      </TaskRowContent>
      <TaskRowActions className={a.actions ? "opacity-100" : undefined}>
        <Button variant="ghost" size="icon-xs" aria-label="More">
          <RiMore2Fill />
        </Button>
      </TaskRowActions>
    </TaskRow>
  );
}

export const taskRowStory = defineStory({
  id: "task-row",
  title: "Task row",
  group: "Compounds",
  description:
    "The row the planner is built around. The check ring carries the list colour, only P1 gets a flag, a scheduled time shows in brand, and the grip and actions appear on hover. inline is the one-line list layout.",
  args: {
    layout: { control: "select", options: ["stacked", "inline"], default: "stacked" },
    state: { control: "select", options: ["default", "done", "dragging"], default: "default" },
    actions: { control: "boolean", default: false },
  },
  render: (a) => (
    <div className="w-90 rounded-2xl bg-background p-2 shadow-md inset-ring inset-ring-border">
      {groups.map((g) => (
        <TaskGroup key={g.label}>
          <TaskGroupHeader>
            {g.icon === "inbox" && <RiInbox2Line />}
            <TaskGroupLabel tone={g.tone}>{g.label}</TaskGroupLabel>
            <TaskGroupCount>{g.tasks.filter((t) => !t.done).length}</TaskGroupCount>
          </TaskGroupHeader>
          {g.tasks.map((t, i) => (
            <Row key={t.title} task={t} a={a} first={g.label === "Today" && i === 0} />
          ))}
        </TaskGroup>
      ))}
    </div>
  ),
  code: (a) =>
    [
      `<TaskRow${a.layout !== "stacked" ? ` layout="${a.layout}"` : ""} scheduled>`,
      '  <TaskRowGrip aria-label="Move Pitch deck" />',
      '  <TaskRowCheck color="var(--color-blue-500)" />',
      "  <TaskRowContent>",
      "    <TaskRowTitle>Pitch deck</TaskRowTitle>",
      "    <TaskRowMeta>",
      "      <TaskRowWhen><RiCalendarCheckLine />Thu 14:00</TaskRowWhen>",
      "    </TaskRowMeta>",
      "  </TaskRowContent>",
      "  <TaskRowActions>…</TaskRowActions>",
      "</TaskRow>",
    ].join("\n"),
  matrix: { rows: "state", cols: "layout" },
});

export const dragChipStory = defineStory({
  id: "drag-chip",
  title: "Drag chip",
  group: "Compounds",
  description:
    "What a task shrinks to while you drag it over the calendar: a small dark chip with the list-colour dot. It has no position of its own; the planner places it at the pointer.",
  args: {
    title: { control: "text", default: "Draft pitch deck" },
  },
  render: (a) => (
    <DragChip>
      <EventBlockDot color="var(--color-blue-500)" />
      <DragChipLabel>{String(a.title)}</DragChipLabel>
    </DragChip>
  ),
  code: () =>
    [
      "<DragChip>",
      "  <EventBlockDot />",
      "  <DragChipLabel>Draft pitch deck</DragChipLabel>",
      "</DragChip>",
    ].join("\n"),
});
