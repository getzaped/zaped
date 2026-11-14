import { cn } from "@zaped/ui/lib/utils";
import type { ComponentProps } from "react";

type ProgressStepState = "COMPLETE" | "CURRENT" | "UPCOMING";

function ProgressSteps({ className, ...props }: ComponentProps<"ol">) {
  return (
    <ol data-slot="progress-steps" className={cn("flex w-full gap-1.5", className)} {...props} />
  );
}

function ProgressStep({
  className,
  state = "UPCOMING",
  ...props
}: ComponentProps<"li"> & { state?: ProgressStepState }) {
  return (
    <li
      data-slot="progress-step"
      data-state={state}
      aria-current={state === "CURRENT" ? "step" : undefined}
      className={cn(
        "h-1 flex-1 rounded-full bg-border transition-colors duration-200 ease-out data-[state=COMPLETE]:bg-foreground data-[state=CURRENT]:bg-brand",
        className,
      )}
      {...props}
    />
  );
}

function ProgressStepsLabel({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="progress-steps-label"
      className={cn("text-xs font-medium text-muted-foreground tabular-nums", className)}
      {...props}
    />
  );
}

export { ProgressStep, ProgressSteps, ProgressStepsLabel, type ProgressStepState };
