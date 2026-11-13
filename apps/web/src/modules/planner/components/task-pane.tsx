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
import { useState, type RefObject } from "react";

import { TASK_PANE_COPY, TASK_TAB_OPTIONS, TaskGroupKey, TaskTab } from "../constants";
import { countOpen, countOpenInGroups, groupTodos } from "../lib/group";
import type { Todo, TodoActions } from "../types";
import { QuickAdd } from "./quick-add";
import { TaskItem } from "./task-item";

export function TaskPane({
  todos,
  isLoading,
  isCreating,
  today,
  actions,
  quickAddRef,
  className,
}: {
  todos: Todo[];
  isLoading: boolean;
  isCreating: boolean;
  today: Date;
  actions: TodoActions;
  quickAddRef: RefObject<HTMLInputElement | null>;
  className?: string;
}) {
  const [tab, setTab] = useState(TaskTab.TODAY);
  const groupsFor = groupTodos(todos, today);
  const groups = groupsFor(tab);

  return (
    <aside className={cn("flex min-h-0 min-w-0 flex-col border-r border-border", className)}>
      <div className="flex h-16 shrink-0 items-center border-b border-border px-3">
        <Tabs value={tab} onValueChange={(value: TaskTab) => setTab(value)} className="min-w-0">
          <TabsList variant="pill">
            {TASK_TAB_OPTIONS.map(({ value, label, icon: Icon }) => (
              <TabsTrigger key={value} value={value}>
                <Icon />
                {label}
                <TabsCount>{countOpenInGroups(groupsFor(value))}</TabsCount>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>
      <QuickAdd
        tab={tab}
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
              <TaskGroup key={group.key}>
                <TaskGroupHeader>
                  <TaskGroupLabel tone={group.key === TaskGroupKey.OVERDUE ? "overdue" : "default"}>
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
