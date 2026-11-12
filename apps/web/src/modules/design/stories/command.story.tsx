import {
  RiAddLine,
  RiCalendarEventLine,
  RiInbox2Line,
  RiLayoutLeft2Line,
  RiSunLine,
  RiTimeLine,
} from "@remixicon/react";
import { Button } from "@zaped/ui/components/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@zaped/ui/components/command";
import { Kbd } from "@zaped/ui/components/kbd";
import { useEffect, useState } from "react";

import { defineStory, type Args } from "../lib/story";

const calendars = [
  { name: "Work", color: "bg-blue-base" },
  { name: "Meetings", color: "bg-orange-base" },
  { name: "Personal", color: "bg-pink-base" },
];

function Palette({ a }: { a: Args }) {
  return (
    <>
      <CommandInput placeholder="Search tasks, events or actions…" />
      <CommandList>
        <CommandEmpty>Nothing matches that search.</CommandEmpty>
        {!a.empty && (
          <>
            <CommandGroup heading="Jump to">
              <CommandItem>
                <RiSunLine />
                Today
              </CommandItem>
              <CommandItem>
                <RiInbox2Line />
                Inbox
              </CommandItem>
              <CommandItem>
                <RiTimeLine />
                Upcoming
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Actions">
              <CommandItem>
                <RiAddLine />
                New task
                <CommandShortcut>
                  <Kbd>⌘</Kbd>
                  <Kbd>N</Kbd>
                </CommandShortcut>
              </CommandItem>
              <CommandItem>
                <RiCalendarEventLine />
                New event
                <CommandShortcut>
                  <Kbd>⌘</Kbd>
                  <Kbd>E</Kbd>
                </CommandShortcut>
              </CommandItem>
              <CommandItem>
                <RiLayoutLeft2Line />
                Switch layout
                <CommandShortcut>
                  <Kbd>⌥</Kbd>
                  <Kbd>1</Kbd>
                </CommandShortcut>
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Calendars">
              {calendars.map((c) => (
                <CommandItem key={c.name}>
                  <span className={`mx-1.5 size-2 rounded-xs ${c.color}`} />
                  {c.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}
      </CommandList>
      <CommandFooter>
        <span className="flex items-center gap-1.5">
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd>
          Navigate
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>↵</Kbd>
          Select
        </span>
        <span className="ml-auto flex items-center gap-1.5">
          <Kbd>Esc</Kbd>
          Close
        </span>
      </CommandFooter>
    </>
  );
}

function DialogDemo({ a, theme }: { a: Args; theme: string }) {
  const [open, setOpen] = useState(Boolean(a.open));
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Search
        <Kbd>⌘K</Kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} className={theme}>
        <Command>
          <Palette a={a} />
        </Command>
      </CommandDialog>
    </>
  );
}

export const commandStory = defineStory({
  id: "command",
  title: "Command",
  group: "Primitives",
  description:
    "shadcn's Command on cmdk: the ⌘K palette. A 48px search row, grouped results with icons and key hints, and a footer of shortcuts. inline draws it in place, as a filter list would.",
  args: {
    display: { control: "select", options: ["inline", "dialog"], default: "inline" },
    empty: { control: "boolean", default: false },
    open: { control: "boolean", default: false },
  },
  render: (a, theme) =>
    a.display === "dialog" ? (
      <DialogDemo key={String(a.open)} a={a} theme={theme} />
    ) : (
      <Command className="h-auto w-150 rounded-2xl shadow-md inset-ring inset-ring-border">
        <Palette a={a} />
      </Command>
    ),
  code: (a) =>
    [
      a.display === "dialog" ? "<CommandDialog open={open} onOpenChange={setOpen}>" : "",
      "<Command>",
      '  <CommandInput placeholder="Search tasks, events or actions…" />',
      "  <CommandList>",
      "    <CommandEmpty>Nothing matches that search.</CommandEmpty>",
      '    <CommandGroup heading="Jump to">',
      "      <CommandItem><RiSunLine />Today</CommandItem>",
      "    </CommandGroup>",
      "  </CommandList>",
      "  <CommandFooter>…</CommandFooter>",
      "</Command>",
      a.display === "dialog" ? "</CommandDialog>" : "",
    ]
      .filter(Boolean)
      .join("\n"),
});
