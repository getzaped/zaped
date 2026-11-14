import { z } from "zod";

import { ClockFormat, PREFERENCE_DEFAULTS, WeekStart } from "@/constants/preference";
import { ThemeName } from "@/constants/theme";
import { CLOCK_OPTIONS, THEME_OPTIONS, WEEK_START_OPTIONS } from "@/modules/settings";
import { Choice } from "@/shared/components/choice";
import { defineStepView } from "@/shared/progress/define";
import { updatePreferences } from "@/shared/stores/preferences";

import { Setting } from "../components/setting";
import { ONBOARDING_COPY, OnboardingStep } from "../constants";
import { detectClock, detectWeekStart } from "../lib/device";
import type { OnboardingContext } from "../types";

const lookValues = z.object({
  theme: z.enum(ThemeName),
  weekStartsOn: z.enum(WeekStart),
  clockFormat: z.enum(ClockFormat),
});

export const lookStep = defineStepView<z.infer<typeof lookValues>, OnboardingContext>({
  key: OnboardingStep.LOOK,
  title: ONBOARDING_COPY.LOOK_TITLE,
  description: ONBOARDING_COPY.LOOK_DESCRIPTION,
  values: lookValues,
  defaults: ({ preferences }) => ({
    theme: preferences.theme,
    weekStartsOn:
      preferences.weekStartsOn === PREFERENCE_DEFAULTS.WEEK_STARTS_ON
        ? detectWeekStart()
        : preferences.weekStartsOn,
    clockFormat:
      preferences.clockFormat === PREFERENCE_DEFAULTS.CLOCK_FORMAT
        ? detectClock()
        : preferences.clockFormat,
  }),
  Fields: ({ values, setValue }) => (
    <div className="flex flex-col gap-5">
      <Setting label={ONBOARDING_COPY.THEME}>
        <Choice
          label={ONBOARDING_COPY.THEME}
          value={values.theme}
          options={THEME_OPTIONS}
          onChange={(theme) => {
            setValue("theme", theme);
            updatePreferences({ theme });
          }}
        />
      </Setting>
      <Setting label={ONBOARDING_COPY.WEEK_START}>
        <Choice
          label={ONBOARDING_COPY.WEEK_START}
          value={values.weekStartsOn}
          options={WEEK_START_OPTIONS}
          onChange={(weekStartsOn) => setValue("weekStartsOn", weekStartsOn)}
        />
      </Setting>
      <Setting label={ONBOARDING_COPY.CLOCK}>
        <Choice
          label={ONBOARDING_COPY.CLOCK}
          value={values.clockFormat}
          options={CLOCK_OPTIONS}
          onChange={(clockFormat) => setValue("clockFormat", clockFormat)}
        />
      </Setting>
    </div>
  ),
  toPayload: (values) => values,
  beforeSubmit: (values) => updatePreferences(values),
});
