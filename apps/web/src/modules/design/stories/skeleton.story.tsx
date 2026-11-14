import { Skeleton } from "@zaped/ui/components/skeleton";

import { defineStory } from "../lib/story";

const widths = ["w-44", "w-36", "w-52", "w-28", "w-40"];

export const skeletonStory = defineStory({
  id: "skeleton",
  title: "Skeleton",
  group: "Primitives",
  description:
    "shadcn's Skeleton: a soft muted block that pulses while content loads. Shown as a loading task list.",
  args: {
    rows: { control: "select", options: ["3", "5"], default: "3" },
  },
  render: (a) => (
    <div className="flex w-80 flex-col">
      <Skeleton className="mb-2 h-3 w-16" />
      {widths.slice(0, Number(a.rows)).map((w) => (
        <div key={w} className="flex items-center gap-2.5 py-2">
          <Skeleton className="size-4 rounded-full" />
          <Skeleton className={`h-3.5 ${w}`} />
          <Skeleton className="ml-auto h-3 w-8" />
        </div>
      ))}
    </div>
  ),
  code: () => `<Skeleton className="h-3.5 w-44" />`,
});
