import { RiArrowLeftLine } from "@remixicon/react";
import { Link } from "@tanstack/react-router";
import { Button } from "@zaped/ui/components/button";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldTitle,
} from "@zaped/ui/components/field";
import { SectionHeader, SectionHeaderTitle } from "@zaped/ui/components/section-header";
import { Switch } from "@zaped/ui/components/switch";
import { ToggleGroup, ToggleGroupItem } from "@zaped/ui/components/toggle-group";
import { cn } from "@zaped/ui/lib/utils";
import type { ComponentType, ReactNode } from "react";

import {
  LAYOUT_OPTIONS,
  PLANNER_VIEW_OPTIONS,
  TASK_TAB_OPTIONS,
  TaskTab,
  formatHour,
  openingDefaults,
} from "@/modules/planner";
import { usePreferences } from "@/shared/hooks/use-preferences";

import {
  BLOCK_MINUTE_OPTIONS,
  CLOCK_OPTIONS,
  DAY_START_HOURS,
  PLANNER_PATH,
  SETTINGS_COPY,
  SETTINGS_SECTION_OPTIONS,
  SettingsSection,
  THEME_OPTIONS,
  WEEK_START_OPTIONS,
  type Option,
} from "../constants";

function Choice<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: (Option<T> & { icon?: ComponentType })[];
  onChange: (value: T) => void;
}) {
  return (
    <ToggleGroup
      aria-label={label}
      value={[String(value)]}
      onValueChange={(values: string[]) => {
        const next = options.find((option) => String(option.value) === values[0]);
        if (next) onChange(next.value);
      }}
    >
      {options.map(({ value: optionValue, label: optionLabel, icon: Icon }) => (
        <ToggleGroupItem key={String(optionValue)} value={String(optionValue)}>
          {Icon && <Icon />}
          {optionLabel}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

function Row({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <Field
      orientation="horizontal"
      className="items-center border-b border-border py-4 last:border-b-0"
    >
      <FieldContent>
        <FieldTitle>{title}</FieldTitle>
        <FieldDescription>{hint}</FieldDescription>
      </FieldContent>
      {children}
    </Field>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-1">
      <SectionHeader>
        <SectionHeaderTitle>{title}</SectionHeaderTitle>
      </SectionHeader>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      <FieldGroup className="gap-0">{children}</FieldGroup>
    </section>
  );
}

export function SettingsPage() {
  const { preferences, update } = usePreferences();
  const opening = openingDefaults(preferences);
  const hourOptions = DAY_START_HOURS.map((hour) => ({
    value: hour,
    label: formatHour(hour, preferences.clockFormat),
  }));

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
          {SETTINGS_SECTION_OPTIONS.map(({ value, label, icon: Icon }) => (
            <span
              key={value}
              aria-current={value === SettingsSection.PREFERENCES ? "page" : undefined}
              className={cn(
                "flex h-9 items-center gap-2.5 rounded-lg px-3 text-sm text-muted-foreground [&>svg]:size-4.5",
                value === SettingsSection.PREFERENCES && "bg-muted text-foreground",
              )}
            >
              <Icon />
              {label}
            </span>
          ))}
        </nav>
        <main className="flex min-w-0 flex-col gap-10">
          <Section title={SETTINGS_COPY.APPEARANCE}>
            <Row title={SETTINGS_COPY.THEME} hint={SETTINGS_COPY.THEME_HINT}>
              <Choice
                label={SETTINGS_COPY.THEME}
                value={preferences.theme}
                options={THEME_OPTIONS}
                onChange={(theme) => update({ theme })}
              />
            </Row>
          </Section>
          <Section title={SETTINGS_COPY.CALENDAR}>
            <Row title={SETTINGS_COPY.SHADE_WEEKENDS} hint={SETTINGS_COPY.SHADE_WEEKENDS_HINT}>
              <Switch
                aria-label={SETTINGS_COPY.SHADE_WEEKENDS}
                checked={preferences.shadeWeekends}
                onCheckedChange={(shadeWeekends: boolean) => update({ shadeWeekends })}
              />
            </Row>
            <Row title={SETTINGS_COPY.WEEK_START} hint={SETTINGS_COPY.WEEK_START_HINT}>
              <Choice
                label={SETTINGS_COPY.WEEK_START}
                value={preferences.weekStartsOn}
                options={WEEK_START_OPTIONS}
                onChange={(weekStartsOn) => update({ weekStartsOn })}
              />
            </Row>
            <Row title={SETTINGS_COPY.CLOCK} hint={SETTINGS_COPY.CLOCK_HINT}>
              <Choice
                label={SETTINGS_COPY.CLOCK}
                value={preferences.clockFormat}
                options={CLOCK_OPTIONS}
                onChange={(clockFormat) => update({ clockFormat })}
              />
            </Row>
          </Section>
          <Section title={SETTINGS_COPY.OPENING} hint={SETTINGS_COPY.OPENING_HINT}>
            <Row title={SETTINGS_COPY.VIEW} hint={SETTINGS_COPY.VIEW_HINT}>
              <Choice
                label={SETTINGS_COPY.VIEW}
                value={opening.view}
                options={PLANNER_VIEW_OPTIONS}
                onChange={(defaultView) => update({ defaultView })}
              />
            </Row>
            <Row title={SETTINGS_COPY.LAYOUT} hint={SETTINGS_COPY.LAYOUT_HINT}>
              <Choice
                label={SETTINGS_COPY.LAYOUT}
                value={opening.layout}
                options={LAYOUT_OPTIONS}
                onChange={(defaultLayout) => update({ defaultLayout })}
              />
            </Row>
            <Row title={SETTINGS_COPY.TAB} hint={SETTINGS_COPY.TAB_HINT}>
              <Choice
                label={SETTINGS_COPY.TAB}
                value={opening.tab}
                options={TASK_TAB_OPTIONS}
                onChange={(defaultTab) => {
                  if (defaultTab !== TaskTab.LIST) update({ defaultTab });
                }}
              />
            </Row>
          </Section>
          <Section title={SETTINGS_COPY.TASKS}>
            <Row title={SETTINGS_COPY.BLOCK_MINUTES} hint={SETTINGS_COPY.BLOCK_MINUTES_HINT}>
              <Choice
                label={SETTINGS_COPY.BLOCK_MINUTES}
                value={preferences.blockMinutes}
                options={BLOCK_MINUTE_OPTIONS}
                onChange={(blockMinutes) => update({ blockMinutes })}
              />
            </Row>
            <Row title={SETTINGS_COPY.DAY_START} hint={SETTINGS_COPY.DAY_START_HINT}>
              <Choice
                label={SETTINGS_COPY.DAY_START}
                value={preferences.dayStartHour}
                options={hourOptions}
                onChange={(dayStartHour) => update({ dayStartHour })}
              />
            </Row>
          </Section>
        </main>
      </div>
    </div>
  );
}
