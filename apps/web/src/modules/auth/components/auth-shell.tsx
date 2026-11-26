import type { ReactNode } from "react";

import heroSrc from "../assets/auth-hero.webp";
import { AUTH_COPY } from "../constants";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh gap-10 bg-background py-10 text-foreground lg:h-svh">
      <main className="flex flex-1 items-center justify-center px-4 lg:px-8">
        <div className="flex w-full max-w-90 flex-col gap-8">{children}</div>
      </main>
      <div className="relative hidden aspect-[760/944] h-full shrink-0 overflow-hidden lg:block">
        <img src={heroSrc} alt="" className="absolute inset-y-0 left-0 h-full w-auto max-w-none" />
      </div>
    </div>
  );
}

export function AuthHeading({ title, description }: { title: string; description?: string }) {
  return (
    <div className="flex flex-col gap-3">
      <img src="/logo.png" alt={AUTH_COPY.BRAND} className="size-11.25 rounded-md shadow-md" />
      <h1 className="text-[30px]/9.5 font-semibold text-foreground">{title}</h1>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
    </div>
  );
}
