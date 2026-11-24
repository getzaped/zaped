import { createPopoverHandle } from "@zaped/ui/components/popover";

import type { CalendarEvent } from "../types";

export const eventPopover = createPopoverHandle<CalendarEvent>();

export const DRAFT_SURFACE_SELECTOR = "[data-slot=time-grid-column], [data-slot=month-grid-day]";
