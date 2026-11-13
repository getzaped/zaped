import { getRouteApi } from "@tanstack/react-router";
import { isSameDay } from "date-fns";

import { CalendarPane } from "../components/calendar-pane";
import { TaskPane } from "../components/task-pane";
import { useNow } from "../hooks/use-now";
import { useTodos } from "../hooks/use-todos";
import { fromDayKey, toDayKey } from "../lib/dates";

const route = getRouteApi("/_auth/planner");

export function PlannerPage() {
  const now = useNow();
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const { todos, isLoading, isCreating, actions } = useTodos();

  const date = search.date ? fromDayKey(search.date) : now;

  return (
    <div className="grid h-svh grid-cols-[340px_minmax(0,1fr)] bg-background text-foreground">
      <TaskPane
        todos={todos}
        isLoading={isLoading}
        isCreating={isCreating}
        today={now}
        actions={actions}
      />
      <CalendarPane
        todos={todos}
        now={now}
        date={date}
        view={search.view}
        onDateChange={(next) =>
          navigate({
            search: (prev) => ({
              ...prev,
              date: isSameDay(next, now) ? undefined : toDayKey(next),
            }),
          })
        }
        onViewChange={(view) => navigate({ search: (prev) => ({ ...prev, view }) })}
        actions={actions}
      />
    </div>
  );
}
