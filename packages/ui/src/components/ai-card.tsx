import { cn } from "@zaped/ui/lib/utils";
import type { ComponentProps } from "react";

function AiCard({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="ai-card"
      className={cn(
        "relative overflow-hidden rounded-2xl bg-background p-4 text-sm shadow-xs inset-ring inset-ring-border *:relative",
        "before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-16 before:bg-linear-to-b before:from-purple-lighter before:to-transparent",
        className,
      )}
      {...props}
    />
  );
}

function AiCardHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="ai-card-header"
      className={cn("flex items-center gap-2", className)}
      {...props}
    />
  );
}

function AiCardTitle({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="ai-card-title"
      className={cn("text-sm font-medium text-foreground", className)}
      {...props}
    />
  );
}

function AiCardMeta({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="ai-card-meta"
      className={cn("ml-auto text-xs text-subtle-foreground", className)}
      {...props}
    />
  );
}

function AiCardBody({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="ai-card-body"
      className={cn("mt-3 mb-4 text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

function AiCardActions({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="ai-card-actions" className={cn("flex gap-2", className)} {...props} />;
}

export { AiCard, AiCardActions, AiCardBody, AiCardHeader, AiCardMeta, AiCardTitle };
