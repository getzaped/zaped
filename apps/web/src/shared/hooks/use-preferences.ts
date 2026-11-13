import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";

import {
  ClockFormat,
  PREFERENCE_DEFAULTS,
  PREFERENCE_ERRORS,
  WeekStart,
} from "@/constants/preference";
import { ThemeName } from "@/constants/theme";
import { orpc, type client } from "@/shared/lib/orpc";

type StoredPreferences = Awaited<ReturnType<(typeof client)["preference"]["get"]>>;

type Snapshot = { previous?: StoredPreferences };

export type PreferencePatch = Parameters<(typeof client)["preference"]["update"]>[0];

const preferencesSchema = z.object({
  theme: z.enum(ThemeName).catch(PREFERENCE_DEFAULTS.THEME),
  weekStartsOn: z.enum(WeekStart).catch(PREFERENCE_DEFAULTS.WEEK_STARTS_ON),
  clockFormat: z.enum(ClockFormat).catch(PREFERENCE_DEFAULTS.CLOCK_FORMAT),
  shadeWeekends: z.boolean().catch(PREFERENCE_DEFAULTS.SHADE_WEEKENDS),
  defaultView: z.string(),
  defaultLayout: z.string(),
  defaultTab: z.string(),
  blockMinutes: z.number().catch(PREFERENCE_DEFAULTS.BLOCK_MINUTES),
  dayStartHour: z.number().catch(PREFERENCE_DEFAULTS.DAY_START_HOUR),
});

export type Preferences = z.infer<typeof preferencesSchema>;

const parsePreferences = (stored: StoredPreferences) => preferencesSchema.parse(stored);

export const preferencesQuery = () => orpc.preference.get.queryOptions();

export function usePreferences() {
  const queryClient = useQueryClient();
  const key = orpc.preference.get.queryKey();
  const { data } = useSuspenseQuery({ ...preferencesQuery(), select: parsePreferences });

  const refetchWhenIdle = () => {
    if (queryClient.isMutating({ mutationKey: orpc.preference.key() }) > 1) return;
    return queryClient.invalidateQueries({ queryKey: orpc.preference.key() });
  };

  const mutation = useMutation(
    orpc.preference.update.mutationOptions({
      onMutate: async (patch: PreferencePatch): Promise<Snapshot> => {
        await queryClient.cancelQueries({ queryKey: key });
        const previous = queryClient.getQueryData<StoredPreferences>(key);
        queryClient.setQueryData<StoredPreferences>(
          key,
          (stored) => stored && { ...stored, ...patch },
        );
        return { previous };
      },
      onError: (_error, _patch, snapshot) => {
        if (snapshot?.previous) queryClient.setQueryData(key, snapshot.previous);
        toast.error(PREFERENCE_ERRORS.SAVE_FAILED);
      },
      onSettled: refetchWhenIdle,
    }),
  );

  return { preferences: data, update: (patch: PreferencePatch) => mutation.mutate(patch) };
}
