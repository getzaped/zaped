import { Button } from "@zaped/ui/components/button";
import { Spinner } from "@zaped/ui/components/spinner";
import { cn } from "@zaped/ui/lib/utils";

import { defineStory } from "../lib/story";

const sizes = { "4": "size-4", "5": "size-5", "6": "size-6" } as const;

export const spinnerStory = defineStory({
  id: "spinner",
  title: "Spinner",
  group: "Primitives",
  description:
    "shadcn's Spinner with the explorations' arc icon. It takes the text colour around it and stops spinning under reduced motion.",
  args: {
    size: { control: "select", options: ["4", "5", "6"], default: "4" },
    context: { control: "select", options: ["alone", "button", "step"], default: "alone" },
  },
  render: (a) => {
    const size = sizes[a.size as keyof typeof sizes];
    if (a.context === "button")
      return (
        <Button disabled>
          <Spinner data-icon="inline-start" className={size} />
          Saving…
        </Button>
      );
    if (a.context === "step")
      return (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner className={cn(size, "text-purple-base")} />
          Ranking free blocks ≥ 2h before the deadline
        </div>
      );
    return <Spinner className={size} />;
  },
  code: (a) => `<Spinner${a.size !== "4" ? ` className="size-${a.size}"` : ""} />`,
  matrix: { rows: "context", cols: "size" },
});
