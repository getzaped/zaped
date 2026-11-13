import { ChipSwatch } from "@zaped/ui/components/chip";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@zaped/ui/components/empty";
import { ScrollArea } from "@zaped/ui/components/scroll-area";
import { Spinner } from "@zaped/ui/components/spinner";
import { Tabs, TabsCount, TabsList, TabsTrigger } from "@zaped/ui/components/tabs";
import {
  TaskGroup,
  TaskGroupCount,
  TaskGroupHeader,
  TaskGroupLabel,
} from "@zaped/ui/components/task-row";
import { cn } from "@zaped/ui/lib/utils";
import { useEffect, useRef, type RefObject } from "react";

import { TASK_PANE_COPY, TASK_TAB_OPTIONS, TaskTab } from "../constants";
import { countOpen, countOpenInGroups, groupsForView } from "../lib/group";
import { usePlannerLists } from "../lists-context";
import type { TaskView, Todo, TodoActions } from "../types";
import { ListMenu } from "./list-menu";
import { QuickAdd } from "./quick-add";
import { TaskItem } from "./task-item";

const ACTIVE_TAB_SELECTOR = "[role=tab][data-active]";

export function TaskPane({
  todos,
  isLoading,
  isCreating,
  today,
  actions,
  view,
  onViewChange,
  quickAddRef,
  className,
}: {
  todos: Todo[];
  isLoading: boolean;
  isCreating: boolean;
  today: Date;
  actions: TodoActions;
  view: TaskView;
  onViewChange: (view: TaskView) => void;
  quickAddRef: RefObject<HTMLInputElement | null>;
  className?: string;
}) {
  const { lists } = usePlannerLists();
  const groups = groupsForView(view, todos, today, lists);
  const tabs = useRef<HTMLDivElement>(null);

  useEffect(() => {
    tabs.current
      ?.querySelector(ACTIVE_TAB_SELECTOR)
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [view.tab, view.listId, lists]);

  return (
    <aside className={cn("flex min-h-0 min-w-0 flex-col border-r border-border", className)}>
      <div className="flex h-16 shrink-0 items-center border-b border-border px-3">
        <Tabs
          ref={tabs}
          value={view.tab}
          onValueChange={(tab: TaskTab) => {
            if (tab !== TaskTab.LIST) onViewChange({ tab });
          }}
          className="min-w-0 overflow-x-auto scrollbar-none"
        >
          <TabsList variant="pill">
            {TASK_TAB_OPTIONS.map(({ value, label, icon: Icon }) => (
              <TabsTrigger key={value} value={value}>
                {Icon && <Icon />}
                {label}
                <TabsCount>
                  {countOpenInGroups(groupsForView({ tab: value }, todos, today, lists))}
                </TabsCount>
              </TabsTrigger>
            ))}
            <ListMenu view={view} todos={todos} onViewChange={onViewChange} />
          </TabsList>
        </Tabs>
      </div>
      <QuickAdd
        view={view}
        today={today}
        isCreating={isCreating}
        actions={actions}
        inputRef={quickAddRef}
      />
      {isLoading ? (
        <div className="grid flex-1 place-items-center">
          <Spinner />
        </div>
      ) : groups.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>{TASK_PANE_COPY.EMPTY_TITLE}</EmptyTitle>
            <EmptyDescription>{TASK_PANE_COPY.EMPTY_DESCRIPTION}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ScrollArea fade className="flex-1">
          <div className="px-2 pb-20">
            {groups.map((group) => (
              <TaskGroup key={group.id}>
                <TaskGroupHeader>
                  {group.color && <ChipSwatch style={{ background: group.color }} />}
                  <TaskGroupLabel tone={group.overdue ? "overdue" : "default"}>
                    {group.label}
                  </TaskGroupLabel>
                  <TaskGroupCount>{countOpen(group.tasks)}</TaskGroupCount>
                </TaskGroupHeader>
                {group.tasks.map((todo) => (
                  <TaskItem key={todo.id} todo={todo} today={today} actions={actions} />
                ))}
              </TaskGroup>
            ))}
          </div>
        </ScrollArea>
      )}
    </aside>
  );
}
