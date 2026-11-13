import { DragChip, DragChipLabel } from "@zaped/ui/components/drag-chip";
import { EventBlockDot } from "@zaped/ui/components/event-block";

import { DragKind } from "../constants";
import type { DragState } from "../hooks/use-timeblock-dnd";
import { colorOf } from "../lib/colors";
import { usePlannerLists } from "../lists-context";

export function DragChipOverlay({ drag }: { drag: DragState | null }) {
  const { listsById } = usePlannerLists();
  if (drag?.kind !== DragKind.SCHEDULE) return null;

  return (
    <DragChip>
      <EventBlockDot color={colorOf(drag.todo, listsById)} />
      <DragChipLabel>{drag.todo.text}</DragChipLabel>
    </DragChip>
  );
}
