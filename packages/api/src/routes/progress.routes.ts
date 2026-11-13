import { protectedProcedure } from "../app/procedures";
import { progressStepInput, progressTrackInput } from "../dto/progress.dto";
import type { ProgressService } from "../services/progress.service";

export function progressRoutes(progress: ProgressService) {
  return {
    get: protectedProcedure
      .input(progressTrackInput)
      .handler(({ input, context }) => progress.get(context.session.user.id, input)),
    submit: protectedProcedure
      .input(progressStepInput)
      .handler(({ input, context }) => progress.submit(context.session.user.id, input)),
    skip: protectedProcedure
      .input(progressTrackInput)
      .handler(({ input, context }) => progress.skip(context.session.user.id, input)),
    back: protectedProcedure
      .input(progressTrackInput)
      .handler(({ input, context }) => progress.back(context.session.user.id, input)),
    dismiss: protectedProcedure
      .input(progressTrackInput)
      .handler(({ input, context }) => progress.dismiss(context.session.user.id, input)),
  };
}
