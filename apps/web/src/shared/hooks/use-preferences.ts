import {
  DEFAULT_PREFERENCES,
  updatePreferences,
  usePreferenceStore,
} from "@/shared/stores/preferences";

export type { PreferencePatch, Preferences } from "@/shared/stores/preferences";

export function usePreferences() {
  const values = usePreferenceStore((state) => state.values);
  return { preferences: values ?? DEFAULT_PREFERENCES, update: updatePreferences };
}
