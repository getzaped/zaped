import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";

import { orpc, type client } from "@/shared/lib/orpc";

import type { ProgressTrack } from "./constants";

export type ProgressState = Awaited<ReturnType<(typeof client)["progress"]["get"]>>;

type ProgressInput = Parameters<(typeof client)["progress"]["get"]>[0];

type StepKey = Parameters<(typeof client)["progress"]["submit"]>[0]["stepKey"];

export const progressQuery = (track: ProgressTrack) => {
  const input: ProgressInput = { track };
  return orpc.progress.get.queryOptions({ input });
};

export function useProgress(track: ProgressTrack) {
  const queryClient = useQueryClient();
  const query = progressQuery(track);
  const { data: state } = useSuspenseQuery(query);
  const write = {
    onSuccess: (next: ProgressState) => queryClient.setQueryData(query.queryKey, next),
  };

  const submit = useMutation(orpc.progress.submit.mutationOptions(write));
  const skip = useMutation(orpc.progress.skip.mutationOptions(write));
  const back = useMutation(orpc.progress.back.mutationOptions(write));
  const dismiss = useMutation(orpc.progress.dismiss.mutationOptions(write));

  const index = state.steps.findIndex((step) => step.key === state.currentStepKey);

  return {
    state,
    step: state.steps[index],
    index,
    total: state.steps.length,
    submit: (stepKey: StepKey, data: unknown) => submit.mutateAsync({ track, stepKey, data }),
    skip: () => skip.mutateAsync({ track }),
    back: () => back.mutateAsync({ track }),
    dismiss: () => dismiss.mutateAsync({ track }),
    isPending: submit.isPending || skip.isPending || back.isPending || dismiss.isPending,
  };
}
