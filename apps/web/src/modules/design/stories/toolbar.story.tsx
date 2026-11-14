import {
  RiAddLine,
  RiArrowLeftRightLine,
  RiCalendar2Line,
  RiCalendarEventLine,
  RiCheckboxCircleLine,
  RiContrast2Line,
  RiLayoutLeft2Line,
  RiListCheck3,
  RiSearch2Line,
  RiSettings3Line,
  RiSparkling2Fill,
} from "@remixicon/react";
import { Avatar, AvatarFallback } from "@zaped/ui/components/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@zaped/ui/components/dropdown-menu";
import { Kbd } from "@zaped/ui/components/kbd";
import { Popover, PopoverContent, PopoverTrigger } from "@zaped/ui/components/popover";
import { ToggleGroup, ToggleGroupItem } from "@zaped/ui/components/toggle-group";
import { Toolbar, ToolbarButton, ToolbarSeparator } from "@zaped/ui/components/toolbar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@zaped/ui/components/tooltip";
import type { ReactElement } from "react";

import { defineStory, type Args } from "../lib/story";

const layouts = [
  { value: "tasks", label: "Tasks", key: "⌥1", Icon: RiListCheck3 },
  { value: "split", label: "Split", key: "⌥2", Icon: RiLayoutLeft2Line },
  { value: "calendar", label: "Calendar", key: "⌥3", Icon: RiCalendar2Line },
];

function Tip({ label, keys, children }: { label: string; keys?: string; children: ReactElement }) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent side="top" sideOffset={10}>
        {label}
        {keys && <Kbd>{keys}</Kbd>}
      </TooltipContent>
    </Tooltip>
  );
}

function Bar({ a, theme }: { a: Args; theme: string }) {
  const open = String(a.menu);
  return (
    <div className="flex h-90 w-160 items-end justify-center pb-6">
      <Toolbar aria-label="zaped">
        <Tip label="Search" keys="⌘K">
          <ToolbarButton aria-label="Search">
            <RiSearch2Line />
          </ToolbarButton>
        </Tip>
        <DropdownMenu defaultOpen={open === "new"}>
          <DropdownMenuTrigger render={<ToolbarButton aria-label="New" />}>
            <RiAddLine />
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" sideOffset={10} className={`${theme} w-55`}>
            <DropdownMenuItem>
              <RiCheckboxCircleLine />
              Task
              <DropdownMenuShortcut>
                <Kbd>N</Kbd>
              </DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <RiCalendarEventLine />
              Event
              <DropdownMenuShortcut>
                <Kbd>E</Kbd>
              </DropdownMenuShortcut>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Popover defaultOpen={open === "layout"}>
          <PopoverTrigger render={<ToolbarButton aria-label="Change layout" />}>
            <RiLayoutLeft2Line />
          </PopoverTrigger>
          <PopoverContent side="top" sideOffset={10} showArrow={false} className={`${theme} p-1`}>
            <ToggleGroup variant="tile" spacing={1} defaultValue={["split"]} aria-label="Layout">
              {layouts.map(({ value, label, key, Icon }) => (
                <ToggleGroupItem key={value} value={value}>
                  <Icon />
                  {label}
                  <Kbd className="text-[10px]">{key}</Kbd>
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </PopoverContent>
        </Popover>
        <Tip label="Ask zaped" keys="⌘J">
          <ToolbarButton tone="ai" aria-label="Ask zaped">
            <RiSparkling2Fill />
          </ToolbarButton>
        </Tip>
        <ToolbarSeparator />
        <DropdownMenu defaultOpen={open === "account"}>
          <DropdownMenuTrigger render={<ToolbarButton aria-label="Settings" />}>
            <RiSettings3Line />
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" sideOffset={10} className={`${theme} w-55`}>
            <div className="flex items-center gap-2.5 p-2">
              <Avatar color="purple">
                <AvatarFallback>AM</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">Alex Morgan</div>
                <div className="text-xs text-muted-foreground">Personal · Free</div>
              </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <RiArrowLeftRightLine />
              Switch workspace
            </DropdownMenuItem>
            <DropdownMenuItem>
              <RiContrast2Line />
              Theme
              <DropdownMenuShortcut>
                <Kbd>D</Kbd>
              </DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <RiSettings3Line />
              Settings
              <DropdownMenuShortcut>
                <Kbd>,</Kbd>
              </DropdownMenuShortcut>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Toolbar>
    </div>
  );
}

export const toolbarStory = defineStory({
  id: "toolbar",
  title: "Toolbar",
  group: "Compounds",
  description:
    "The floating toolbar: search, new, layout, ask and settings in a frosted pill, on base-ui's Toolbar so arrow keys move between buttons. New and settings open menus; layout opens three tiles.",
  args: {
    menu: { control: "select", options: ["none", "new", "layout", "account"], default: "none" },
  },
  render: (a, theme) => <Bar key={String(a.menu)} a={a} theme={theme} />,
  code: () =>
    [
      '<Toolbar aria-label="zaped">',
      '  <ToolbarButton aria-label="Search"><RiSearch2Line /></ToolbarButton>',
      "  <DropdownMenu>",
      '    <DropdownMenuTrigger render={<ToolbarButton aria-label="New" />}><RiAddLine /></DropdownMenuTrigger>',
      '    <DropdownMenuContent side="top">…</DropdownMenuContent>',
      "  </DropdownMenu>",
      '  <ToolbarButton tone="ai" aria-label="Ask zaped"><RiSparkling2Fill /></ToolbarButton>',
      "  <ToolbarSeparator />",
      "</Toolbar>",
    ].join("\n"),
});
