import { RiArrowLeftLine } from "@remixicon/react";
import { Link, Outlet } from "@tanstack/react-router";
import { Button } from "@zaped/ui/components/button";

import {
  PLANNER_PATH,
  SETTINGS_COPY,
  SETTINGS_PATHS,
  SETTINGS_SECTION_OPTIONS,
} from "../constants";

export function SettingsLayout() {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border px-4">
        <Button variant="ghost" size="sm" nativeButton={false} render={<Link to={PLANNER_PATH} />}>
          <RiArrowLeftLine />
          {SETTINGS_COPY.BACK}
        </Button>
        <h1 className="text-base font-medium">{SETTINGS_COPY.TITLE}</h1>
      </header>
      <div className="mx-auto grid w-full max-w-240 flex-1 gap-10 px-4 py-8 md:grid-cols-[180px_1fr]">
        <nav aria-label={SETTINGS_COPY.NAV_LABEL} className="flex flex-col gap-1">
          {SETTINGS_SECTION_OPTIONS.map(({ value, label, icon: Icon, to }) => (
            <Link
              key={value}
              to={to}
              activeOptions={{ exact: to === SETTINGS_PATHS.PREFERENCES }}
              className="flex h-9 items-center gap-2.5 rounded-md px-3 text-sm text-muted-foreground transition-colors hover:text-foreground data-[status=active]:bg-muted data-[status=active]:text-foreground [&>svg]:size-4.5"
            >
              <Icon />
              {label}
            </Link>
          ))}
        </nav>
        <main className="flex min-w-0 flex-col gap-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
