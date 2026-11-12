import { cn } from "@zaped/ui/lib/utils";
import type { ReactNode } from "react";

export function Canvas({
  theme,
  className,
  children,
}: {
  theme: "light" | "dark";
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={theme}>
      <div
        className={cn(
          "rounded-xl bg-background text-foreground inset-ring inset-ring-border",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
