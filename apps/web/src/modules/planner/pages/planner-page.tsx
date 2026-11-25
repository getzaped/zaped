import { DndContext, DragOverlay } from "@dnd-kit/core";
import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { cn } from "@zaped/ui/lib/utils";
import { isSameDay } from "date-fns";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";

import { ThemeName } from "@/constants/theme";
import { Assistant } from "@/modules/assistant";
import { usePreferences } from "@/shared/hooks/use-preferences";

import { CalendarPane } from "../components/calendar-pane";
import { DragChipOverlay } from "../components/drag-chip-overlay";
import { PlannerToolbar } from "../components/planner-toolbar";
import { SearchPalette } from "../components/search-palette";
import { TaskPane } from "../components/task-pane";
import {
  LAYOUT_COLUMNS,
  PlannerLayout,
  PlannerView,
  SETTINGS_PATH,
  SHORTCUTS,
  Shortcut,
  TaskTab,
} from "../constants";
import { useLists } from "../hooks/use-lists";
import { useNow } from "../hooks/use-now";
import { usePlannerShortcuts } from "../hooks/use-planner-shortcuts";
import { useCalendarEventActions } from "../hooks/use-calendar-event-actions";
import { chipAtPointer, useTimeblockDnd } from "../hooks/use-timeblock-dnd";
import { useTodos } from "../hooks/use-todos";
import { fromDayKey, toDayKey } from "../lib/dates";
import { openingDefaults } from "../lib/opening";
import { ListsProvider } from "../lists-context";
import { isScheduled, type List, type TaskView, type Todo } from "../types";

const route = getRouteApi("/_protected/");

const OVERLAY_MODIFIERS = [chipAtPointer];

const SHOWS_TASKS = new Set([PlannerLayout.TASKS, PlannerLayout.SPLIT]);

const SHOWS_CALENDAR = new Set([PlannerLayout.SPLIT, PlannerLayout.CALENDAR]);

function PlannerShortcuts({ handlers }: { handlers: Record<Shortcut, () => void> }) {
  usePlannerShortcuts(handlers);
  return null;
}

export function PlannerPage() {
  const now = useNow();
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const goTo = useNavigate();
  const { resolvedTheme } = useTheme();
  const { preferences, update: updatePreferences } = usePreferences();
  const opening = openingDefaults(preferences);
  const { todos, isLoading, isCreating, actions } = useTodos();
  const lists = useLists();
  const eventActions = useCalendarEventActions();
  const dnd = useTimeblockDnd(actions, preferences, eventActions.move);
  const quickAddRef = useRef<HTMLInputElement>(null);
  const askRef = useRef<HTMLInputElement>(null);
  const [wantsQuickAdd, setWantsQuickAdd] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [pendingReveal, setPendingReveal] = useState<string | null>(null);

  const date = search.date ? fromDayKey(search.date) : now;
  const layout = search.layout ?? opening.layout;
  const calendarView = search.view ?? opening.view;
  const tab = search.tab ?? opening.tab;
  const listMissing =
    tab === TaskTab.LIST &&
    lists.lists.length > 0 &&
    !(search.listId && lists.listsById.has(search.listId));
  const view: TaskView = listMissing
    ? { tab: TaskTab.INBOX }
    : { tab, listId: tab === TaskTab.LIST ? search.listId : undefined };

  const setView = (next: TaskView) =>
    navigate({ search: (prev) => ({ ...prev, tab: next.tab, listId: next.listId }) });

  const showView = (next: PlannerView) =>
    navigate({
      search: (prev) => ({
        ...prev,
        view: next,
        layout: SHOWS_CALENDAR.has(layout) ? layout : PlannerLayout.SPLIT,
      }),
    });

  const setLayout = (next: PlannerLayout) =>
    navigate({ search: (prev) => ({ ...prev, layout: next }) });

  const setDate = (next: Date) =>
    navigate({
      search: (prev) => ({ ...prev, date: isSameDay(next, now) ? undefined : toDayKey(next) }),
    });

  const focusQuickAdd = () => {
    if (!SHOWS_TASKS.has(layout)) setLayout(PlannerLayout.SPLIT);
    setWantsQuickAdd(true);
  };

  useEffect(() => {
    if (!wantsQuickAdd || !SHOWS_TASKS.has(layout)) return;
    quickAddRef.current?.focus();
    setWantsQuickAdd(false);
  }, [wantsQuickAdd, layout]);

  const toggleTheme = () =>
    updatePreferences({
      theme: resolvedTheme === ThemeName.DARK ? ThemeName.LIGHT : ThemeName.DARK,
    });

  const openList = (list: List) =>
    navigate({
      search: (prev) => ({
        ...prev,
        layout: SHOWS_TASKS.has(layout) ? layout : PlannerLayout.SPLIT,
        tab: list.isInbox ? TaskTab.INBOX : TaskTab.LIST,
        listId: list.isInbox ? undefined : list.id,
      }),
    });

  const revealTask = (todo: Todo) => {
    if (isScheduled(todo)) {
      navigate({
        search: (prev) => ({
          ...prev,
          layout: SHOWS_CALENDAR.has(layout) ? layout : PlannerLayout.SPLIT,
          date: isSameDay(todo.scheduledAt, now) ? undefined : toDayKey(todo.scheduledAt),
        }),
      });
      setPendingReveal(
        `:is([data-slot=time-grid], [data-slot=month-grid]) [data-task-id="${todo.id}"]`,
      );
      return;
    }
    const list = lists.listsById.get(todo.listId);
    if (list) openList(list);
    setPendingReveal(`[data-slot=task-row][data-task-id="${todo.id}"] [data-slot=task-row-grip]`);
  };

  useEffect(() => {
    if (!pendingReveal || searchOpen) return;
    const target = document.querySelector<HTMLElement>(pendingReveal);
    if (!target) return;
    target.scrollIntoView({ block: "center" });
    target.focus();
    setPendingReveal(null);
  }, [pendingReveal, searchOpen, search, todos]);

  const shortcuts: Record<Shortcut, () => void> = {
    [Shortcut.SEARCH]: () => setSearchOpen((isOpen) => !isOpen),
    [Shortcut.NEW_TASK]: focusQuickAdd,
    [Shortcut.ASK]: () => askRef.current?.focus(),
    [Shortcut.LAYOUT_TASKS]: () => setLayout(PlannerLayout.TASKS),
    [Shortcut.LAYOUT_SPLIT]: () => setLayout(PlannerLayout.SPLIT),
    [Shortcut.LAYOUT_CALENDAR]: () => setLayout(PlannerLayout.CALENDAR),
    [Shortcut.TOGGLE_THEME]: toggleTheme,
    [Shortcut.VIEW_DAY]: () => showView(PlannerView.DAY),
    [Shortcut.VIEW_WEEK]: () => showView(PlannerView.WEEK),
    [Shortcut.VIEW_MONTH]: () => showView(PlannerView.MONTH),
    [Shortcut.GO_TODAY]: () => setDate(now),
    [Shortcut.OPEN_SETTINGS]: () => goTo({ to: SETTINGS_PATH }),
  };

  return (
    <ListsProvider value={lists}>
      <DndContext {...dnd.context}>
        <PlannerShortcuts handlers={shortcuts} />
        <div
          data-dragging={dnd.drag ? "" : undefined}
          className={cn(
            "grid h-svh bg-background text-foreground data-dragging:cursor-grabbing data-dragging:select-none data-dragging:**:cursor-grabbing",
            LAYOUT_COLUMNS[layout],
          )}
        >
          {SHOWS_TASKS.has(layout) && (
            <TaskPane
              todos={todos}
              isLoading={isLoading}
              isCreating={isCreating}
              today={now}
              actions={actions}
              view={view}
              onViewChange={setView}
              quickAddRef={quickAddRef}
              className={
                layout === PlannerLayout.TASKS ? "mx-auto w-full max-w-180 border-r-0" : undefined
              }
            />
          )}
          {SHOWS_CALENDAR.has(layout) && (
            <CalendarPane
              todos={todos}
              now={now}
              date={date}
              view={calendarView}
              onDateChange={setDate}
              onViewChange={(view) => navigate({ search: (prev) => ({ ...prev, view }) })}
              onOpenDay={(day) =>
                navigate({
                  search: (prev) => ({
                    ...prev,
                    view: PlannerView.DAY,
                    date: isSameDay(day, now) ? undefined : toDayKey(day),
                  }),
                })
              }
              actions={actions}
              dnd={dnd}
            />
          )}
        </div>
        <PlannerToolbar
          layout={layout}
          onLayoutChange={setLayout}
          onNewTask={focusQuickAdd}
          onSearch={() => setSearchOpen(true)}
          onToggleTheme={toggleTheme}
        />
        <Assistant inputRef={askRef} shortcutLabel={SHORTCUTS[Shortcut.ASK].LABEL} />
        <SearchPalette
          open={searchOpen}
          onOpenChange={setSearchOpen}
          todos={todos}
          today={now}
          onRevealTask={revealTask}
          onOpenList={openList}
          onAction={(shortcut) => shortcuts[shortcut]()}
        />
        <DragOverlay dropAnimation={null} modifiers={OVERLAY_MODIFIERS}>
          <DragChipOverlay drag={dnd.drag} />
        </DragOverlay>
      </DndContext>
    </ListsProvider>
  );
}
