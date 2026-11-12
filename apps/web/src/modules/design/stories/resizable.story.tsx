import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@zaped/ui/components/resizable";

import { defineStory } from "../lib/story";

function Pane({ label }: { label: string }) {
  return (
    <div className="flex size-full items-center justify-center text-sm text-muted-foreground">
      {label}
    </div>
  );
}

export const resizableStory = defineStory({
  id: "resizable",
  title: "Resizable",
  group: "Primitives",
  description:
    "shadcn's Resizable on react-resizable-panels. line is the thin desktop divider, grip adds a pill, and bar is the 28px mobile split between the day and the list.",
  args: {
    direction: { control: "select", options: ["horizontal", "vertical"], default: "horizontal" },
    handle: { control: "select", options: ["line", "grip", "bar"], default: "grip" },
  },
  render: (a) => {
    const vertical = a.direction === "vertical";
    return (
      <div className="h-90 w-160 overflow-hidden rounded-2xl border bg-background">
        <ResizablePanelGroup
          key={String(a.direction)}
          orientation={vertical ? "vertical" : "horizontal"}
        >
          <ResizablePanel defaultSize={vertical ? "55%" : "40%"} minSize="20%">
            <Pane label={vertical ? "Day" : "Tasks"} />
          </ResizablePanel>
          <ResizableHandle variant={a.handle as "line" | "grip" | "bar"} />
          <ResizablePanel minSize="20%">
            <Pane label={vertical ? "List" : "Calendar"} />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    );
  },
  code: (a) =>
    [
      `<ResizablePanelGroup orientation="${a.direction}">`,
      '  <ResizablePanel defaultSize="40%">…</ResizablePanel>',
      `  <ResizableHandle${a.handle !== "line" ? ` variant="${a.handle}"` : ""} />`,
      "  <ResizablePanel>…</ResizablePanel>",
      "</ResizablePanelGroup>",
    ].join("\n"),
  matrix: { rows: "direction", cols: "handle" },
});
