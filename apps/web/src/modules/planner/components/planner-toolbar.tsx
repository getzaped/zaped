import {
  RiAddLine,
  RiContrast2Line,
  RiLogoutBoxRLine,
  RiSearch2Line,
  RiSettings3Line,
} from "@remixicon/react";
import { useNavigate } from "@tanstack/react-router";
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
import { useState, type ReactElement } from "react";

import { authClient } from "@/modules/auth";
import { clearPreferences } from "@/shared/stores/preferences";

import {
  LAYOUT_OPTIONS,
  SETTINGS_PATH,
  SHORTCUTS,
  Shortcut,
  TOOLBAR_COPY,
  type PlannerLayout,
} from "../constants";

const MENU_SIDE_OFFSET_PX = 10;

const ROOT_PATH = "/";

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

function Tip({
  label,
  shortcut,
  children,
}: {
  label: string;
  shortcut?: Shortcut;
  children: ReactElement;
}) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent side="top" sideOffset={MENU_SIDE_OFFSET_PX}>
        {label}
        {shortcut && <Kbd>{SHORTCUTS[shortcut].LABEL}</Kbd>}
      </TooltipContent>
    </Tooltip>
  );
}

function LayoutPicker({
  layout,
  onLayoutChange,
}: {
  layout: PlannerLayout;
  onLayoutChange: (layout: PlannerLayout) => void;
}) {
  const [open, setOpen] = useState(false);
  const current = LAYOUT_OPTIONS.find((option) => option.value === layout) ?? LAYOUT_OPTIONS[0];
  const Icon = current?.icon;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<ToolbarButton aria-label={TOOLBAR_COPY.CHANGE_LAYOUT} />}>
        {Icon && <Icon />}
      </PopoverTrigger>
      <PopoverContent side="top" sideOffset={MENU_SIDE_OFFSET_PX} showArrow={false} className="p-1">
        <ToggleGroup
          variant="tile"
          spacing={1}
          value={[layout]}
          onValueChange={(values: string[]) => {
            const next = LAYOUT_OPTIONS.find((option) => option.value === values[0]);
            if (!next) return;
            onLayoutChange(next.value);
            setOpen(false);
          }}
          aria-label={TOOLBAR_COPY.LAYOUT}
        >
          {LAYOUT_OPTIONS.map(({ value, label, icon: OptionIcon, shortcut }) => (
            <ToggleGroupItem key={value} value={value}>
              <OptionIcon />
              {label}
              <Kbd className="text-[10px]">{SHORTCUTS[shortcut].LABEL}</Kbd>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </PopoverContent>
    </Popover>
  );
}

function AccountMenu({ onToggleTheme }: { onToggleTheme: () => void }) {
  const navigate = useNavigate();
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const signOut = async () => {
    await clearPreferences();
    await authClient.signOut({
      fetchOptions: { onSuccess: () => navigate({ to: ROOT_PATH }) },
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<ToolbarButton aria-label={TOOLBAR_COPY.ACCOUNT} />}>
        <RiSettings3Line />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" sideOffset={MENU_SIDE_OFFSET_PX} className="w-60">
        {user && (
          <>
            <div className="flex items-center gap-2.5 p-2">
              <Avatar color="purple">
                <AvatarFallback>{initialsOf(user.name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">{user.name}</div>
                <div className="truncate text-xs text-muted-foreground">{user.email}</div>
              </div>
            </div>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem onClick={onToggleTheme}>
          <RiContrast2Line />
          {TOOLBAR_COPY.THEME}
          <DropdownMenuShortcut>
            <Kbd>{SHORTCUTS[Shortcut.TOGGLE_THEME].LABEL}</Kbd>
          </DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate({ to: SETTINGS_PATH })}>
          <RiSettings3Line />
          {TOOLBAR_COPY.SETTINGS}
          <DropdownMenuShortcut>
            <Kbd>{SHORTCUTS[Shortcut.OPEN_SETTINGS].LABEL}</Kbd>
          </DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={signOut}>
          <RiLogoutBoxRLine />
          {TOOLBAR_COPY.SIGN_OUT}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function PlannerToolbar({
  layout,
  onLayoutChange,
  onNewTask,
  onSearch,
  onToggleTheme,
}: {
  layout: PlannerLayout;
  onLayoutChange: (layout: PlannerLayout) => void;
  onNewTask: () => void;
  onSearch: () => void;
  onToggleTheme: () => void;
}) {
  return (
    <div className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2">
      <Toolbar aria-label={TOOLBAR_COPY.LABEL}>
        <Tip label={TOOLBAR_COPY.SEARCH} shortcut={Shortcut.SEARCH}>
          <ToolbarButton aria-label={TOOLBAR_COPY.SEARCH} onClick={onSearch}>
            <RiSearch2Line />
          </ToolbarButton>
        </Tip>
        <Tip label={TOOLBAR_COPY.NEW_TASK} shortcut={Shortcut.NEW_TASK}>
          <ToolbarButton aria-label={TOOLBAR_COPY.NEW_TASK} onClick={onNewTask}>
            <RiAddLine />
          </ToolbarButton>
        </Tip>
        <LayoutPicker layout={layout} onLayoutChange={onLayoutChange} />
        <ToolbarSeparator />
        <AccountMenu onToggleTheme={onToggleTheme} />
      </Toolbar>
    </div>
  );
}
