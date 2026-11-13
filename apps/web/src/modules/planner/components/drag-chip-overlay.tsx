import { DragChip, DragChipLabel } from "@zaped/ui/components/drag-chip";
import { EventBlockDot } from "@zaped/ui/components/event-block";
import type { CSSProperties } from "react";

import { DragKind, TASK_BLOCK_COLOR } from "../constants";
import type { DragState } from "../hooks/use-timeblock-dnd";

const CHIP_STYLE = {
  "--event-bar": `var(--color-${TASK_BLOCK_COLOR}-500)`,
} as CSSProperties;

export function DragChipOverlay({ drag }: { drag: DragState | null }) {
  if (drag?.kind !== DragKind.SCHEDULE) return null;

  return (
    <DragChip style={CHIP_STYLE}>
      <EventBlockDot />
      <DragChipLabel>{drag.todo.text}</DragChipLabel>
    </DragChip>
  );
}
