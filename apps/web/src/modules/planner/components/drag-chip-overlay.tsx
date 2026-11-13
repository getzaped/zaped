import { DragChip, DragChipLabel } from "@zaped/ui/components/drag-chip";
import { EventBlockDot } from "@zaped/ui/components/event-block";

import { DragKind, TASK_BLOCK_COLOR } from "../constants";
import type { DragState } from "../hooks/use-timeblock-dnd";

export function DragChipOverlay({ drag }: { drag: DragState | null }) {
  if (drag?.kind !== DragKind.SCHEDULE) return null;

  return (
    <DragChip>
      <EventBlockDot color={TASK_BLOCK_COLOR} />
      <DragChipLabel>{drag.todo.text}</DragChipLabel>
    </DragChip>
  );
}
