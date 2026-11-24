import { cn } from "@zaped/ui/lib/utils";
import type { ComponentProps } from "react";

function CheckList({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="check-list" className={cn("flex flex-col", className)} {...props} />;
}

function CheckListGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="check-list-group"
      className={cn(
        "flex items-center gap-1.5 px-2.5 pt-2.5 pb-1 text-xs text-subtle-foreground [&>svg]:size-3.5 [&>svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}

function CheckListItem({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      data-slot="check-list-item"
      className={cn(
        "flex h-8 cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-[13px] font-medium text-muted-foreground transition duration-200 ease-out select-none hover:bg-accent hover:text-foreground has-data-unchecked:text-subtle-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { CheckList, CheckListGroup, CheckListItem };
