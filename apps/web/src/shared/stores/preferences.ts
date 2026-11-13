import { ORPCError } from "@orpc/client";
import { z } from "zod";
import { create } from "zustand";
import { persist } from "zustand/middleware";

import {
  ClockFormat,
  PREFERENCE_DEFAULTS,
  PREFERENCE_SYNC,
  WeekStart,
} from "@/constants/preference";
import { ThemeName } from "@/constants/theme";
import { client } from "@/shared/lib/orpc";

export type PreferencePatch = Parameters<(typeof client)["preference"]["update"]>[0];

const preferencesSchema = z.object({
  theme: z.enum(ThemeName).catch(PREFERENCE_DEFAULTS.THEME),
  weekStartsOn: z.enum(WeekStart).catch(PREFERENCE_DEFAULTS.WEEK_STARTS_ON),
  clockFormat: z.enum(ClockFormat).catch(PREFERENCE_DEFAULTS.CLOCK_FORMAT),
  shadeWeekends: z.boolean().catch(PREFERENCE_DEFAULTS.SHADE_WEEKENDS),
  defaultView: z.string().catch(PREFERENCE_DEFAULTS.DEFAULT_VIEW),
  defaultLayout: z.string().catch(PREFERENCE_DEFAULTS.DEFAULT_LAYOUT),
  defaultTab: z.string().catch(PREFERENCE_DEFAULTS.DEFAULT_TAB),
  blockMinutes: z.number().catch(PREFERENCE_DEFAULTS.BLOCK_MINUTES),
  dayStartHour: z.number().catch(PREFERENCE_DEFAULTS.DAY_START_HOUR),
});

export type Preferences = z.infer<typeof preferencesSchema>;

export const DEFAULT_PREFERENCES: Preferences = preferencesSchema.parse({});

type PreferenceState = {
  userId: string | null;
  values: Preferences | null;
  pending: PreferencePatch;
};

const EMPTY_STATE: PreferenceState = { userId: null, values: null, pending: {} };

export const usePreferenceStore = create<PreferenceState>()(
  persist(() => EMPTY_STATE, { name: PREFERENCE_SYNC.STORE_KEY }),
);

const { getState, setState } = usePreferenceStore;

const parse = (values: object) => preferencesSchema.parse(values);

const hasPending = () => Object.keys(getState().pending).length > 0;

let timer: ReturnType<typeof setTimeout> | undefined;

let syncing = false;

function schedule(delay: number = PREFERENCE_SYNC.DELAY_MS) {
  clearTimeout(timer);
  timer = setTimeout(() => void flushPreferences(), delay);
}

export async function flushPreferences() {
  clearTimeout(timer);
  const { userId, pending } = getState();
  if (syncing || !userId || !hasPending()) return;
  syncing = true;
  const retry = await client.preference
    .update(pending)
    .then(() => false)
    .catch((error: unknown) => !(error instanceof ORPCError && error.code === "BAD_REQUEST"))
    .finally(() => {
      syncing = false;
    });
  if (retry) return schedule(PREFERENCE_SYNC.RETRY_DELAY_MS);
  const current = getState();
  if (current.userId !== userId) return;
  const sent = new Map(Object.entries(pending));
  setState({
    pending: Object.fromEntries(
      Object.entries(current.pending).filter(([key, value]) => sent.get(key) !== value),
    ),
  });
  if (hasPending()) schedule();
}

async function refresh(userId: string) {
  try {
    const stored = await client.preference.get();
    const current = getState();
    if (current.userId !== userId) return;
    setState({ values: parse({ ...stored, ...current.pending }) });
  } catch {
    return;
  }
}

export async function hydratePreferences(userId: string) {
  const current = getState();
  if (current.userId === userId && current.values) {
    void refresh(userId);
    if (hasPending()) schedule();
    return;
  }
  const stored = await client.preference.get();
  setState({ userId, values: parse(stored), pending: {} });
}

export function updatePreferences(patch: PreferencePatch) {
  const current = getState();
  setState({
    values: parse({ ...(current.values ?? DEFAULT_PREFERENCES), ...patch }),
    pending: { ...current.pending, ...patch },
  });
  schedule();
}

export async function clearPreferences() {
  await flushPreferences();
  clearTimeout(timer);
  setState(EMPTY_STATE);
}

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => void flushPreferences());
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") void flushPreferences();
  });
}
