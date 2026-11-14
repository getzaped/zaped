import type { Database } from "@zaped/db";
import { progress, progressStep } from "@zaped/db/schema/progress";
import { and, asc, eq } from "drizzle-orm";

import { ProgressStatus, ProgressStepStatus } from "../constants/progress";
import type { TrackDefinition } from "../progress/define";

type ProgressPatch = Partial<
  Pick<typeof progress.$inferInsert, "status" | "currentStepKey" | "completedAt" | "version">
>;

type StepPatch = Partial<Pick<typeof progressStep.$inferInsert, "status" | "data" | "errors">>;

const stepRows = (progressId: string, definition: TrackDefinition) =>
  definition.steps.map((step, position) => ({
    progressId,
    stepKey: step.key,
    position,
    status: ProgressStepStatus.PENDING,
  }));

export class ProgressRepository {
  constructor(private readonly db: Database) {}

  async find(userId: string, track: string) {
    const [row] = await this.db
      .select()
      .from(progress)
      .where(and(eq(progress.userId, userId), eq(progress.track, track)));
    if (!row) return undefined;
    const steps = await this.db
      .select()
      .from(progressStep)
      .where(eq(progressStep.progressId, row.id))
      .orderBy(asc(progressStep.position));
    return { progress: row, steps };
  }

  create(userId: string, definition: TrackDefinition) {
    return this.db.transaction(async (tx) => {
      const [row] = await tx
        .insert(progress)
        .values({
          userId,
          track: definition.track,
          version: definition.version,
          status: ProgressStatus.IN_PROGRESS,
          currentStepKey: definition.steps[0]?.key ?? null,
        })
        .onConflictDoNothing()
        .returning();
      if (row) await tx.insert(progressStep).values(stepRows(row.id, definition));
    });
  }

  rebuild(progressId: string, definition: TrackDefinition) {
    return this.db.transaction(async (tx) => {
      await tx.delete(progressStep).where(eq(progressStep.progressId, progressId));
      await tx.insert(progressStep).values(stepRows(progressId, definition));
      await tx
        .update(progress)
        .set({
          version: definition.version,
          status: ProgressStatus.IN_PROGRESS,
          currentStepKey: definition.steps[0]?.key ?? null,
          completedAt: null,
        })
        .where(eq(progress.id, progressId));
    });
  }

  updateProgress(id: string, patch: ProgressPatch) {
    return this.db.update(progress).set(patch).where(eq(progress.id, id));
  }

  updateStep(id: string, patch: StepPatch) {
    return this.db.update(progressStep).set(patch).where(eq(progressStep.id, id));
  }
}
