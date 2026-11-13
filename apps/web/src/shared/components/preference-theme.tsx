import { useEffect } from "react";

import { useTheme } from "@/shared/components/theme-provider";
import { usePreferences } from "@/shared/hooks/use-preferences";

export function PreferenceTheme() {
  const { preferences } = usePreferences();
  const { setTheme } = useTheme();

  useEffect(() => {
    setTheme(preferences.theme);
  }, [preferences.theme, setTheme]);

  return null;
}
