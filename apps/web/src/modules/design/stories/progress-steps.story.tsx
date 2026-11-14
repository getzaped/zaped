import {
  ProgressStep,
  ProgressSteps,
  ProgressStepsLabel,
} from "@zaped/ui/components/progress-steps";

import { defineStory } from "../lib/story";

const STEPS = ["Look & calendar", "How you plan", "Your lists", "First tasks"];

export const progressStepsStory = defineStory({
  id: "progress-steps",
  title: "Progress steps",
  group: "Compounds",
  description:
    "A segmented bar for multi-step flows: finished steps in foreground, the current one in brand, the rest in border. Pair it with a 'Step n of total' label.",
  args: {
    current: { control: "select", options: ["1", "2", "3", "4"], default: "2" },
  },
  render: (a) => {
    const current = Number(a.current) - 1;
    return (
      <div className="flex w-90 flex-col gap-2.5 rounded-2xl bg-background p-5 shadow-md inset-ring inset-ring-border">
        <ProgressStepsLabel>
          Step {current + 1} of {STEPS.length}
        </ProgressStepsLabel>
        <ProgressSteps aria-label="Setup progress">
          {STEPS.map((step, index) => (
            <ProgressStep
              key={step}
              aria-label={step}
              state={index < current ? "COMPLETE" : index === current ? "CURRENT" : "UPCOMING"}
            />
          ))}
        </ProgressSteps>
      </div>
    );
  },
  code: (a) =>
    [
      "<ProgressSteps>",
      ...STEPS.map((_, index) => {
        const current = Number(a.current) - 1;
        const state = index < current ? "COMPLETE" : index === current ? "CURRENT" : "UPCOMING";
        return `  <ProgressStep state="${state}" />`;
      }),
      "</ProgressSteps>",
    ].join("\n"),
});
