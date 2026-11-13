import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@zaped/ui/components/button";
import {
  ProgressStep,
  ProgressSteps,
  ProgressStepsLabel,
} from "@zaped/ui/components/progress-steps";
import { useEffect, useMemo } from "react";

import { usePreferences } from "@/shared/hooks/use-preferences";
import { orpc } from "@/shared/lib/orpc";
import { FINISHED_STATUSES, FORM_ERROR_KEY, ProgressTrack } from "@/shared/progress/constants";
import { useProgress } from "@/shared/progress/use-progress";

import { ONBOARDING_COPY, PLANNER_PATH } from "../constants";
import { ONBOARDING_STEPS } from "../track";
import type { OnboardingContext } from "../types";

const stateOf = (index: number, current: number) =>
  index < current ? "COMPLETE" : index === current ? "CURRENT" : "UPCOMING";

export function OnboardingPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const progress = useProgress(ProgressTrack.ONBOARDING);
  const { preferences } = usePreferences();
  const lists = useQuery(orpc.list.getAll.queryOptions()).data;
  const now = useMemo(() => new Date(), []);
  const context: OnboardingContext = { preferences, lists: lists ?? [], now };
  const finished = FINISHED_STATUSES.has(progress.state.status);
  const step = progress.step;
  const view = ONBOARDING_STEPS.find((candidate) => candidate.key === step?.key);

  useEffect(() => {
    if (finished) void navigate({ to: PLANNER_PATH });
  }, [finished, navigate]);

  const submit = async (payload: unknown) => {
    if (!step) return;
    await progress.submit(step.key, payload);
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: orpc.list.key() }),
      queryClient.invalidateQueries({ queryKey: orpc.todo.key() }),
    ]);
  };

  const formError = step ? (step.errors[FORM_ERROR_KEY] ?? Object.values(step.errors)[0]) : null;
  const isLast = progress.index === progress.total - 1;

  return (
    <div className="flex min-h-svh flex-col bg-muted text-foreground">
      <header className="flex h-16 shrink-0 items-center justify-between px-6">
        <span className="text-base font-medium">{ONBOARDING_COPY.BRAND}</span>
        <Button variant="ghost" size="sm" onClick={() => void progress.dismiss()}>
          {ONBOARDING_COPY.SKIP_SETUP}
        </Button>
      </header>
      <main className="flex flex-1 items-start justify-center px-4 pt-[8vh] pb-16">
        {view && step && (
          <div className="flex w-full max-w-130 flex-col gap-6 rounded-[20px] bg-background p-8 shadow-md inset-ring inset-ring-border">
            <div className="flex flex-col gap-2.5">
              <ProgressStepsLabel>
                {ONBOARDING_COPY.STEP_OF(progress.index + 1, progress.total)}
              </ProgressStepsLabel>
              <ProgressSteps aria-label={ONBOARDING_COPY.PROGRESS_LABEL}>
                {progress.state.steps.map((candidate, index) => (
                  <ProgressStep
                    key={candidate.key}
                    aria-label={candidate.title}
                    state={stateOf(index, progress.index)}
                  />
                ))}
              </ProgressSteps>
            </div>
            <div className="flex flex-col gap-1.5">
              <h1 className="text-xl font-medium tracking-tight text-foreground">{view.title}</h1>
              <p className="text-sm text-muted-foreground">{view.description}</p>
            </div>
            <view.Form
              key={view.key}
              className="flex flex-col gap-6"
              saved={step.data}
              errors={step.errors}
              context={context}
              onSubmit={(payload) => void submit(payload)}
              footer={
                <>
                  {formError && (
                    <p role="alert" className="text-sm text-destructive">
                      {formError}
                    </p>
                  )}
                  <div className="flex items-center gap-2">
                    {progress.index > 0 && (
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={progress.isPending}
                        onClick={() => void progress.back()}
                      >
                        {ONBOARDING_COPY.BACK}
                      </Button>
                    )}
                    <div className="ml-auto flex items-center gap-2">
                      {step.skippable && (
                        <Button
                          type="button"
                          variant="ghost"
                          disabled={progress.isPending}
                          onClick={() => void progress.skip()}
                        >
                          {ONBOARDING_COPY.SKIP_STEP}
                        </Button>
                      )}
                      <Button type="submit" disabled={progress.isPending}>
                        {isLast ? ONBOARDING_COPY.FINISH : ONBOARDING_COPY.CONTINUE}
                      </Button>
                    </div>
                  </div>
                </>
              }
            />
          </div>
        )}
      </main>
    </div>
  );
}
