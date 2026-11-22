import { protectedProcedure } from "../app/procedures";
import { progressOutput, progressStepInput, progressTrackInput } from "../dto/progress.dto";
import type { ProgressService } from "../services/progress.service";

export function progressRoutes(progress: ProgressService) {
  return {
    get: protectedProcedure
      .route({ method: "GET", path: "/progress/{track}" })
      .input(progressTrackInput)
      .output(progressOutput)
      .handler(({ input, context }) => progress.get(context.session.user.id, input)),
    submit: protectedProcedure
      .route({ method: "POST", path: "/progress/{track}/submit" })
      .input(progressStepInput)
      .output(progressOutput)
      .handler(({ input, context }) => progress.submit(context.session.user.id, input)),
    skip: protectedProcedure
      .route({ method: "POST", path: "/progress/{track}/skip" })
      .input(progressTrackInput)
      .output(progressOutput)
      .handler(({ input, context }) => progress.skip(context.session.user.id, input)),
    back: protectedProcedure
      .route({ method: "POST", path: "/progress/{track}/back" })
      .input(progressTrackInput)
      .output(progressOutput)
      .handler(({ input, context }) => progress.back(context.session.user.id, input)),
    dismiss: protectedProcedure
      .route({ method: "POST", path: "/progress/{track}/dismiss" })
      .input(progressTrackInput)
      .output(progressOutput)
      .handler(({ input, context }) => progress.dismiss(context.session.user.id, input)),
  };
}
