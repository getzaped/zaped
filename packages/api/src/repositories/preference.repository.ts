import type { Database } from "@zaped/db";
import { preference } from "@zaped/db/schema/preference";
import { eq } from "drizzle-orm";

import type { UpdatePreferenceInput } from "../dto/preference.dto";

export class PreferenceRepository {
  constructor(private readonly db: Database) {}

  async get(userId: string) {
    await this.db.insert(preference).values({ userId }).onConflictDoNothing();
    const [row] = await this.db.select().from(preference).where(eq(preference.userId, userId));
    return row;
  }

  async update(userId: string, patch: UpdatePreferenceInput) {
    await this.db.insert(preference).values({ userId }).onConflictDoNothing();
    const [row] = await this.db
      .update(preference)
      .set(patch)
      .where(eq(preference.userId, userId))
      .returning();
    return row;
  }

  async setDefaultCalendar(userId: string, calendarId: string) {
    await this.db.insert(preference).values({ userId }).onConflictDoNothing();
    await this.db
      .update(preference)
      .set({ defaultCalendarId: calendarId })
      .where(eq(preference.userId, userId));
  }
}
