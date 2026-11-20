import { Switch } from "@zaped/ui/components/switch";

import {
  LAYOUT_OPTIONS,
  PLANNER_VIEW_OPTIONS,
  TASK_TAB_OPTIONS,
  TaskTab,
  formatHour,
  openingDefaults,
} from "@/modules/planner";
import { Choice } from "@/shared/components/choice";
import { usePreferences } from "@/shared/hooks/use-preferences";

import { SettingsRow, SettingsSection } from "../components/settings-section";
import {
  BLOCK_MINUTE_OPTIONS,
  CLOCK_OPTIONS,
  DAY_START_HOURS,
  SETTINGS_COPY,
  THEME_OPTIONS,
  WEEK_START_OPTIONS,
} from "../constants";

export function PreferencesPage() {
  const { preferences, update } = usePreferences();
  const opening = openingDefaults(preferences);
  const hourOptions = DAY_START_HOURS.map((hour) => ({
    value: hour,
    label: formatHour(hour, preferences.clockFormat),
  }));

  return (
    <>
      <SettingsSection title={SETTINGS_COPY.APPEARANCE}>
        <SettingsRow title={SETTINGS_COPY.THEME} hint={SETTINGS_COPY.THEME_HINT}>
          <Choice
            label={SETTINGS_COPY.THEME}
            value={preferences.theme}
            options={THEME_OPTIONS}
            onChange={(theme) => update({ theme })}
          />
        </SettingsRow>
      </SettingsSection>
      <SettingsSection title={SETTINGS_COPY.CALENDAR}>
        <SettingsRow title={SETTINGS_COPY.SHADE_WEEKENDS} hint={SETTINGS_COPY.SHADE_WEEKENDS_HINT}>
          <Switch
            aria-label={SETTINGS_COPY.SHADE_WEEKENDS}
            checked={preferences.shadeWeekends}
            onCheckedChange={(shadeWeekends: boolean) => update({ shadeWeekends })}
          />
        </SettingsRow>
        <SettingsRow title={SETTINGS_COPY.WEEK_START} hint={SETTINGS_COPY.WEEK_START_HINT}>
          <Choice
            label={SETTINGS_COPY.WEEK_START}
            value={preferences.weekStartsOn}
            options={WEEK_START_OPTIONS}
            onChange={(weekStartsOn) => update({ weekStartsOn })}
          />
        </SettingsRow>
        <SettingsRow title={SETTINGS_COPY.CLOCK} hint={SETTINGS_COPY.CLOCK_HINT}>
          <Choice
            label={SETTINGS_COPY.CLOCK}
            value={preferences.clockFormat}
            options={CLOCK_OPTIONS}
            onChange={(clockFormat) => update({ clockFormat })}
          />
        </SettingsRow>
      </SettingsSection>
      <SettingsSection title={SETTINGS_COPY.OPENING} hint={SETTINGS_COPY.OPENING_HINT}>
        <SettingsRow title={SETTINGS_COPY.VIEW} hint={SETTINGS_COPY.VIEW_HINT}>
          <Choice
            label={SETTINGS_COPY.VIEW}
            value={opening.view}
            options={PLANNER_VIEW_OPTIONS}
            onChange={(defaultView) => update({ defaultView })}
          />
        </SettingsRow>
        <SettingsRow title={SETTINGS_COPY.LAYOUT} hint={SETTINGS_COPY.LAYOUT_HINT}>
          <Choice
            label={SETTINGS_COPY.LAYOUT}
            value={opening.layout}
            options={LAYOUT_OPTIONS}
            onChange={(defaultLayout) => update({ defaultLayout })}
          />
        </SettingsRow>
        <SettingsRow title={SETTINGS_COPY.TAB} hint={SETTINGS_COPY.TAB_HINT}>
          <Choice
            label={SETTINGS_COPY.TAB}
            value={opening.tab}
            options={TASK_TAB_OPTIONS}
            onChange={(defaultTab) => {
              if (defaultTab !== TaskTab.LIST) update({ defaultTab });
            }}
          />
        </SettingsRow>
      </SettingsSection>
      <SettingsSection title={SETTINGS_COPY.TASKS}>
        <SettingsRow title={SETTINGS_COPY.BLOCK_MINUTES} hint={SETTINGS_COPY.BLOCK_MINUTES_HINT}>
          <Choice
            label={SETTINGS_COPY.BLOCK_MINUTES}
            value={preferences.blockMinutes}
            options={BLOCK_MINUTE_OPTIONS}
            onChange={(blockMinutes) => update({ blockMinutes })}
          />
        </SettingsRow>
        <SettingsRow title={SETTINGS_COPY.DAY_START} hint={SETTINGS_COPY.DAY_START_HINT}>
          <Choice
            label={SETTINGS_COPY.DAY_START}
            value={preferences.dayStartHour}
            options={hourOptions}
            onChange={(dayStartHour) => update({ dayStartHour })}
          />
        </SettingsRow>
      </SettingsSection>{" "}
    </>
  );
}
