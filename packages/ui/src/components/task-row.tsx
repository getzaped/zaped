import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { RiDraggable, RiFlag2Fill } from "@remixicon/react";
import { ColorCheck } from "@zaped/ui/components/color-check";
import { cn } from "@zaped/ui/lib/utils";
import { createContext, useContext, type ComponentProps } from "react";

type TaskRowSize = "default" | "lg";

const TaskRowSizeContext = createContext<TaskRowSize>("default");

function TaskRow({
  className,
  done = false,
  scheduled = false,
  dragging = false,
  layout = "stacked",
  size = "default",
  render,
  ...props
}: useRender.ComponentProps<"div"> & {
  done?: boolean;
  scheduled?: boolean;
  dragging?: boolean;
  layout?: "stacked" | "inline";
  size?: TaskRowSize;
}) {
  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "group/task-row relative flex transition duration-200 ease-out data-dragging:opacity-35",
          size === "lg"
            ? "gap-3 bg-background px-5 pt-3 text-base has-data-[slot=task-row-actions]:pr-4"
            : "gap-2.5 rounded-md px-2 py-2.5 text-sm hover:bg-accent has-data-[slot=task-row-actions]:pr-1",
          layout === "inline" ? "items-center" : "items-start",
          className,
        ),
      },
      props,
    ),
    render,
    state: {
      slot: "task-row",
      done,
      scheduled,
      dragging,
      layout,
      size,
    },
    stateAttributesMapping: {
      done: (v) => (v ? { "data-done": "" } : null),
      scheduled: (v) => (v ? { "data-scheduled": "" } : null),
      dragging: (v) => (v ? { "data-dragging": "" } : null),
      layout: (v) => ({ "data-layout": String(v) }),
      size: (v) => ({ "data-size": String(v) }),
    },
  });
  return <TaskRowSizeContext.Provider value={size}>{element}</TaskRowSizeContext.Provider>;
}

function TaskRowGrip({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="task-row-grip"
      className={cn(
        "absolute top-3 -left-1.5 rounded-sm text-disabled-foreground opacity-0 outline-none transition-opacity duration-200 ease-out group-hover/task-row:opacity-100 focus-visible:text-foreground focus-visible:opacity-100 focus-visible:shadow-focus [&>svg]:size-3.5",
        className,
      )}
      {...props}
    >
      <RiDraggable aria-hidden="true" />
    </button>
  );
}

function TaskRowCheck({ className, ...props }: ComponentProps<typeof ColorCheck>) {
  const size = useContext(TaskRowSizeContext);
  return (
    <ColorCheck
      data-slot="task-row-check"
      shape="round"
      size={size === "lg" ? "lg" : "default"}
      className={cn(size !== "lg" && "group-data-[layout=stacked]/task-row:mt-0.5", className)}
      {...props}
    />
  );
}

function TaskRowContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="task-row-content"
      className={cn(
        "min-w-0 flex-1 group-data-[size=lg]/task-row:border-b group-data-[size=lg]/task-row:border-border group-data-[size=lg]/task-row:pb-3 group-data-[layout=inline]/task-row:flex group-data-[layout=inline]/task-row:items-center group-data-[layout=inline]/task-row:gap-2",
        className,
      )}
      {...props}
    />
  );
}

function TaskRowTitle({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="task-row-title"
      className={cn(
        "font-medium text-foreground decoration-disabled-foreground transition-colors duration-200 ease-out group-data-done/task-row:text-subtle-foreground group-data-done/task-row:line-through group-data-[layout=inline]/task-row:min-w-0 group-data-[layout=inline]/task-row:flex-1 group-data-[layout=inline]/task-row:truncate group-data-[size=lg]/task-row:text-base/5.5 group-data-[size=lg]/task-row:tracking-[-0.011em]",
        className,
      )}
      {...props}
    />
  );
}

function TaskRowFlag({ className, ...props }: ComponentProps<typeof RiFlag2Fill>) {
  return (
    <RiFlag2Fill
      data-slot="task-row-flag"
      aria-label="Priority 1"
      className={cn("ml-1.5 inline size-3.5 align-[-2px] text-red-base", className)}
      {...props}
    />
  );
}

function TaskRowMeta({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="task-row-meta"
      className={cn(
        "mt-1 flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground transition-opacity duration-200 ease-out empty:hidden group-data-done/task-row:opacity-50 group-data-[layout=inline]/task-row:mt-0 group-data-[layout=inline]/task-row:shrink-0 group-data-[layout=inline]/task-row:flex-nowrap group-data-[size=lg]/task-row:text-[13px]",
        className,
      )}
      {...props}
    />
  );
}

function TaskRowWhen({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="task-row-when"
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap group-data-scheduled/task-row:text-brand [&>svg]:size-3.5 [&>svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}

function TaskRowActions({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="task-row-actions"
      className={cn(
        "flex h-5 shrink-0 items-center gap-0.5 opacity-0 transition-opacity duration-200 ease-out group-hover/task-row:opacity-100 focus-within:opacity-100 has-data-popup-open:opacity-100",
        className,
      )}
      {...props}
    />
  );
}

function TaskGroup({ className, ...props }: ComponentProps<"section">) {
  return <section data-slot="task-group" className={cn("flex flex-col", className)} {...props} />;
}

function TaskGroupHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="task-group-header"
      className={cn(
        "flex items-center gap-2 px-2 pt-3.5 pb-1.5 text-subtle-foreground [&>svg]:size-3.5",
        className,
      )}
      {...props}
    />
  );
}

function TaskGroupLabel({
  className,
  tone = "default",
  ...props
}: ComponentProps<"span"> & { tone?: "default" | "overdue" }) {
  return (
    <span
      data-slot="task-group-label"
      data-tone={tone}
      className={cn(
        "text-xs font-medium tracking-subheading text-subtle-foreground data-[tone=overdue]:text-red-base",
        className,
      )}
      {...props}
    />
  );
}

function TaskGroupCount({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="task-group-count"
      className={cn("text-xs text-subtle-foreground tabular-nums", className)}
      {...props}
    />
  );
}

export {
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
};
