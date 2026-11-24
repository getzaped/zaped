import { createPopoverHandle } from "@zaped/ui/components/popover";

import type { CalendarEvent } from "../types";
import type { ComposerTimes } from "./composer-times";

export enum PlannerPopoverType {
  EVENT = "event",
  DRAFT = "draft",
}

export type PlannerPopoverPayload =
  | { type: PlannerPopoverType.EVENT; event: CalendarEvent }
  | { type: PlannerPopoverType.DRAFT; times: ComposerTimes };

export const plannerPopover = createPopoverHandle<PlannerPopoverPayload>();

export const DRAFT_TRIGGER_ID = "planner-draft";
