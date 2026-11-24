import type { ReactNode } from "react";

import { AUTH_COPY } from "../constants";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-muted text-foreground">
      <header className="flex h-16 shrink-0 items-center px-6">
        <span className="text-base font-medium">{AUTH_COPY.BRAND}</span>
      </header>
      <main className="flex flex-1 items-start justify-center px-4 pt-[8vh] pb-16">
        <div className="flex w-full max-w-100 flex-col gap-6 rounded-[20px] bg-background p-8 shadow-md inset-ring inset-ring-border">
          {children}
        </div>
      </main>
    </div>
  );
}

export function AuthHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <h1 className="text-xl font-medium tracking-tight text-foreground">{title}</h1>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
