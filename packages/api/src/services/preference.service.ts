import { ORPCError } from "@orpc/server";

import type { UpdatePreferenceInput } from "../dto/preference.dto";
import type { PreferenceRepository } from "../repositories/preference.repository";

export class PreferenceService {
  constructor(private readonly preferences: PreferenceRepository) {}

  async get(userId: string) {
    const row = await this.preferences.get(userId);
    if (!row) throw new ORPCError("INTERNAL_SERVER_ERROR");
    return row;
  }

  async update(userId: string, patch: UpdatePreferenceInput) {
    const row = await this.preferences.update(userId, patch);
    if (!row) throw new ORPCError("INTERNAL_SERVER_ERROR");
    return row;
  }
}
