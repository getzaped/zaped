import {
  RiArrowLeftRightLine,
  RiCalendar2Line,
  RiContrast2Line,
  RiLayoutLeft2Line,
  RiListCheck3,
  RiLogoutBoxRLine,
  RiSettings3Line,
} from "@remixicon/react";
import { Avatar, AvatarFallback } from "@zaped/ui/components/avatar";
import { Button } from "@zaped/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@zaped/ui/components/dropdown-menu";
import { Kbd } from "@zaped/ui/components/kbd";

import { defineStory } from "../lib/story";

export const dropdownMenuStory = defineStory({
  id: "dropdown-menu",
  title: "Dropdown menu",
  group: "Primitives",
  description:
    "shadcn's DropdownMenu with AlignUI's dropdown: rounded card, 8px item radius, icons in muted grey, an uppercase group label, Kbd shortcuts and a destructive item.",
  args: {
    side: { control: "select", options: ["bottom", "top", "right", "left"], default: "bottom" },
    align: { control: "select", options: ["start", "center", "end"], default: "start" },
  },
  render: (a, theme) => (
    <div className="flex h-[30rem] items-start">
      <DropdownMenu key={`${a.side}-${a.align}`} defaultOpen>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Settings" />}>
          <RiSettings3Line />
        </DropdownMenuTrigger>
        <DropdownMenuContent side={a.side as "bottom"} align={a.align as "start"} className={theme}>
          <div className="flex items-center gap-2.5 p-2">
            <Avatar color="purple">
              <AvatarFallback>AM</AvatarFallback>
            </Avatar>
            <div>
              <div className="text-sm font-medium">Alex Morgan</div>
              <div className="text-xs text-muted-foreground">Personal · Free</div>
            </div>
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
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
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <RiCalendar2Line />
                Week starts on
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className={theme}>
                <DropdownMenuItem>Monday</DropdownMenuItem>
                <DropdownMenuItem>Sunday</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuCheckboxItem defaultChecked>Show weekends</DropdownMenuCheckboxItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuLabel>Layout</DropdownMenuLabel>
            <DropdownMenuRadioGroup defaultValue="split">
              <DropdownMenuRadioItem value="tasks">
                <RiListCheck3 />
                Tasks
                <DropdownMenuShortcut>
                  <Kbd>⌥1</Kbd>
                </DropdownMenuShortcut>
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="split">
                <RiLayoutLeft2Line />
                Split
                <DropdownMenuShortcut>
                  <Kbd>⌥2</Kbd>
                </DropdownMenuShortcut>
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="calendar">
                <RiCalendar2Line />
                Calendar
                <DropdownMenuShortcut>
                  <Kbd>⌥3</Kbd>
                </DropdownMenuShortcut>
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive">
            <RiLogoutBoxRLine />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  ),
  code: () =>
    [
      "<DropdownMenu>",
      '  <DropdownMenuTrigger render={<Button variant="ghost" size="icon" />}>…</DropdownMenuTrigger>',
      "  <DropdownMenuContent>",
      "    <DropdownMenuItem>",
      "      <RiContrast2Line />",
      "      Theme",
      "      <DropdownMenuShortcut><Kbd>D</Kbd></DropdownMenuShortcut>",
      "    </DropdownMenuItem>",
      "    <DropdownMenuSeparator />",
      '    <DropdownMenuItem variant="destructive">Sign out</DropdownMenuItem>',
      "  </DropdownMenuContent>",
      "</DropdownMenu>",
    ].join("\n"),
});
