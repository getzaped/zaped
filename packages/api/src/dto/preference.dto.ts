import z from "zod";

import {
  BLOCK_MINUTES,
  ClockFormat,
  DAY_START_HOUR,
  PreferredLayout,
  PreferredTab,
  PreferredView,
  ThemePreference,
  WeekStart,
} from "../constants/preference";

const valueOf = <T extends Record<string, string>>(values: T) =>
  z.custom<`${T[keyof T]}`>(
    (value) => typeof value === "string" && Object.values(values).includes(value),
  );

export const updatePreferenceInput = z
  .object({
    theme: valueOf(ThemePreference),
    weekStartsOn: z.number().int().min(WeekStart.SUNDAY).max(WeekStart.MONDAY),
    clockFormat: valueOf(ClockFormat),
    shadeWeekends: z.boolean(),
    defaultView: valueOf(PreferredView),
    defaultLayout: valueOf(PreferredLayout),
    defaultTab: valueOf(PreferredTab),
    blockMinutes: z
      .number()
      .int()
      .min(BLOCK_MINUTES.MIN)
      .max(BLOCK_MINUTES.MAX)
      .multipleOf(BLOCK_MINUTES.STEP),
    dayStartHour: z.number().int().min(DAY_START_HOUR.MIN).max(DAY_START_HOUR.MAX),
  })
  .partial()
  .refine((input) => Object.values(input).some((value) => value !== undefined), {
    message: "Nothing to update",
  });

export type UpdatePreferenceInput = z.infer<typeof updatePreferenceInput>;
