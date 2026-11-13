import { protectedProcedure } from "../app/procedures";
import { updatePreferenceInput } from "../dto/preference.dto";
import type { PreferenceService } from "../services/preference.service";

export function preferenceRoutes(preferences: PreferenceService) {
  return {
    get: protectedProcedure.handler(({ context }) => preferences.get(context.session.user.id)),
    update: protectedProcedure
      .input(updatePreferenceInput)
      .handler(({ input, context }) => preferences.update(context.session.user.id, input)),
  };
}
