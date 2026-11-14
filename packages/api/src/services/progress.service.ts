import { ORPCError } from "@orpc/server";

import {
  PROGRESS_ERRORS,
  ProgressStatus,
  ProgressStepStatus,
  type ProgressTrackValue,
} from "../constants/progress";
import {
  progressStatus,
  progressStepStatus,
  type ProgressStepInput,
  type ProgressTrackInput,
} from "../dto/progress.dto";
import type { StepContext, StepServices, TrackDefinition } from "../progress/define";
import { TRACKS } from "../progress/tracks";
import type { ProgressRepository } from "../repositories/progress.repository";

type Loaded = NonNullable<Awaited<ReturnType<ProgressRepository["find"]>>> & {
  definition: TrackDefinition;
};

export class ProgressService {
  constructor(
    private readonly repository: ProgressRepository,
    private readonly services: StepServices,
  ) {}

  private async load(userId: string, track: ProgressTrackValue): Promise<Loaded> {
    const definition = TRACKS[track];
    let found = await this.repository.find(userId, track);
    if (!found) {
      await this.repository.create(userId, definition);
      found = await this.repository.find(userId, track);
    } else if (
      found.progress.version !== definition.version &&
      found.progress.status === ProgressStatus.IN_PROGRESS
    ) {
      await this.repository.rebuild(found.progress.id, definition);
      found = await this.repository.find(userId, track);
    }
    if (!found) throw new ORPCError("INTERNAL_SERVER_ERROR");
    return { ...found, definition };
  }

  private async reload(userId: string, track: ProgressTrackValue) {
    return this.state(await this.load(userId, track));
  }

  private state({ progress, steps, definition }: Loaded) {
    const current = definition.steps.find((step) => step.key === progress.currentStepKey);
    return {
      track: definition.track,
      version: progress.version,
      status: progressStatus.parse(progress.status),
      currentStepKey: current?.key ?? null,
      steps: steps.flatMap((step) => {
        const known = definition.steps.find((candidate) => candidate.key === step.stepKey);
        if (!known) return [];
        return [
          {
            key: known.key,
            title: known.title,
            skippable: known.skippable,
            status: progressStepStatus.parse(step.status),
            data: step.data,
            errors: step.errors ?? {},
          },
        ];
      }),
    };
  }

  private current(loaded: Loaded) {
    if (loaded.progress.status !== ProgressStatus.IN_PROGRESS) {
      throw new ORPCError("BAD_REQUEST", { message: PROGRESS_ERRORS.FINISHED });
    }
    const index = loaded.steps.findIndex((step) => step.stepKey === loaded.progress.currentStepKey);
    const row = loaded.steps[index];
    const definition = loaded.definition.steps.find((step) => step.key === row?.stepKey);
    if (!row || !definition) throw new ORPCError("INTERNAL_SERVER_ERROR");
    return { index, row, definition };
  }

  private async advance(loaded: Loaded, index: number) {
    const next = loaded.steps[index + 1];
    if (next) {
      await this.repository.updateProgress(loaded.progress.id, { currentStepKey: next.stepKey });
      return;
    }
    await this.repository.updateProgress(loaded.progress.id, {
      status: ProgressStatus.COMPLETED,
      currentStepKey: null,
      completedAt: new Date(),
    });
  }

  get(userId: string, { track }: ProgressTrackInput) {
    return this.reload(userId, track);
  }

  async submit(userId: string, { track, stepKey, data }: ProgressStepInput) {
    const loaded = await this.load(userId, track);
    const { index, row, definition } = this.current(loaded);
    if (row.stepKey !== stepKey) {
      throw new ORPCError("BAD_REQUEST", { message: PROGRESS_ERRORS.NOT_CURRENT });
    }
    const ctx: StepContext = { userId, services: this.services };
    const result = await definition.run(ctx, data);
    if (!result.ok) {
      await this.repository.updateStep(row.id, { errors: result.errors });
      return this.reload(userId, track);
    }
    await this.repository.updateStep(row.id, {
      status: ProgressStepStatus.COMPLETED,
      data: result.data,
      errors: null,
    });
    await this.advance(loaded, index);
    return this.reload(userId, track);
  }

  async skip(userId: string, { track }: ProgressTrackInput) {
    const loaded = await this.load(userId, track);
    const { index, row, definition } = this.current(loaded);
    if (!definition.skippable) {
      throw new ORPCError("BAD_REQUEST", { message: PROGRESS_ERRORS.NOT_SKIPPABLE });
    }
    await this.repository.updateStep(row.id, { status: ProgressStepStatus.SKIPPED, errors: null });
    await this.advance(loaded, index);
    return this.reload(userId, track);
  }

  async back(userId: string, { track }: ProgressTrackInput) {
    const loaded = await this.load(userId, track);
    const { index } = this.current(loaded);
    const previous = loaded.steps[index - 1];
    if (!previous) throw new ORPCError("BAD_REQUEST", { message: PROGRESS_ERRORS.NO_PREVIOUS });
    await this.repository.updateProgress(loaded.progress.id, { currentStepKey: previous.stepKey });
    return this.reload(userId, track);
  }

  async dismiss(userId: string, { track }: ProgressTrackInput) {
    const loaded = await this.load(userId, track);
    if (loaded.progress.status === ProgressStatus.IN_PROGRESS) {
      await this.repository.updateProgress(loaded.progress.id, {
        status: ProgressStatus.DISMISSED,
        currentStepKey: null,
        completedAt: new Date(),
      });
    }
    return this.reload(userId, track);
  }
}
