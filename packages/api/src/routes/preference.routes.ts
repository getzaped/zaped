import { protectedProcedure } from "../app/procedures";
import { preferenceOutput, updatePreferenceInput } from "../dto/preference.dto";
import type { PreferenceService } from "../services/preference.service";

export function preferenceRoutes(preferences: PreferenceService) {
  return {
    get: protectedProcedure
      .route({ method: "GET", path: "/preferences" })
      .output(preferenceOutput)
      .handler(({ context }) => preferences.get(context.session.user.id)),
    update: protectedProcedure
      .route({ method: "PATCH", path: "/preferences" })
      .input(updatePreferenceInput)
      .output(preferenceOutput)
      .handler(({ input, context }) => preferences.update(context.session.user.id, input)),
  };
}
