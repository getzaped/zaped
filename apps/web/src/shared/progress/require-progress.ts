import type { QueryClient } from "@tanstack/react-query";
import { redirect } from "@tanstack/react-router";

import { FINISHED_STATUSES, type ProgressTrack } from "./constants";
import { progressQuery } from "./use-progress";

export const isProgressFinished = async (queryClient: QueryClient, track: ProgressTrack) =>
  FINISHED_STATUSES.has((await queryClient.ensureQueryData(progressQuery(track))).status);

export async function requireProgress({
  queryClient,
  track,
  redirectTo,
}: {
  queryClient: QueryClient;
  track: ProgressTrack;
  redirectTo: string;
}) {
  if (!(await isProgressFinished(queryClient, track))) throw redirect({ to: redirectTo });
}
