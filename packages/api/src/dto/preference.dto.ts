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
import { enumValue, storedEnum } from "./enum-value";

export const preferenceFields = {
  theme: enumValue(ThemePreference),
  weekStartsOn: z.number().int().min(WeekStart.SUNDAY).max(WeekStart.MONDAY),
  clockFormat: enumValue(ClockFormat),
  shadeWeekends: z.boolean(),
  defaultView: enumValue(PreferredView),
  defaultLayout: enumValue(PreferredLayout),
  defaultTab: enumValue(PreferredTab),
  blockMinutes: z
    .number()
    .int()
    .min(BLOCK_MINUTES.MIN)
    .max(BLOCK_MINUTES.MAX)
    .multipleOf(BLOCK_MINUTES.STEP),
  dayStartHour: z.number().int().min(DAY_START_HOUR.MIN).max(DAY_START_HOUR.MAX),
};

export const updatePreferenceInput = z
  .object(preferenceFields)
  .partial()
  .refine((input) => Object.values(input).some((value) => value !== undefined), {
    message: "Nothing to update",
  });

export const preferenceOutput = z.object({
  ...preferenceFields,
  theme: storedEnum(ThemePreference),
  clockFormat: storedEnum(ClockFormat),
  defaultView: storedEnum(PreferredView),
  defaultLayout: storedEnum(PreferredLayout),
  defaultTab: storedEnum(PreferredTab),
  defaultCalendarId: z.uuid().nullable(),
  updatedAt: z.date(),
});

export type UpdatePreferenceInput = z.infer<typeof updatePreferenceInput>;
export type PreferenceOutput = z.infer<typeof preferenceOutput>;
