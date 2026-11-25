import { cn } from "@zaped/ui/lib/utils";
import type { ComponentProps } from "react";

const kinds = {
  add: { op: "+", label: "Added", className: "bg-green-lighter text-green-base" },
  move: { op: "→", label: "Moved", className: "bg-orange-lighter text-orange-base" },
  remove: { op: "−", label: "Removed", className: "bg-red-lighter text-red-base" },
  change: { op: "~", label: "Changed", className: "bg-blue-lighter text-blue-base" },
} as const;

function PlanDiff({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="plan-diff"
      className={cn("overflow-hidden rounded-md inset-ring inset-ring-border", className)}
      {...props}
    />
  );
}

function PlanDiffRow({
  className,
  kind,
  children,
  ...props
}: ComponentProps<"div"> & { kind: keyof typeof kinds }) {
  const k = kinds[kind];
  return (
    <div
      data-slot="plan-diff-row"
      data-kind={kind}
      className={cn(
        "flex items-center gap-2.5 border-b border-border px-3 py-2 text-[13px] text-foreground last:border-b-0",
        className,
      )}
      {...props}
    >
      <span
        role="img"
        aria-label={k.label}
        className={cn(
          "grid size-4.5 shrink-0 place-items-center rounded-[4px] text-xs font-semibold",
          k.className,
        )}
      >
        {k.op}
      </span>
      {children}
    </div>
  );
}

function PlanDiffTime({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="plan-diff-time"
      className={cn("ml-auto shrink-0 text-muted-foreground tabular-nums", className)}
      {...props}
    />
  );
}

export { PlanDiff, PlanDiffRow, PlanDiffTime };
