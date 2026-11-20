import { MINUTES_PER_DAY, SNAP_MINUTES } from "../constants";

export const snap = (minutes: number) => Math.round(minutes / SNAP_MINUTES) * SNAP_MINUTES;

export const snapDown = (minutes: number) => Math.floor(minutes / SNAP_MINUTES) * SNAP_MINUTES;

export const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export const minutesAt = (element: HTMLElement, y: number) => {
  const rect = element.getBoundingClientRect();
  return ((y - rect.top) / rect.height) * MINUTES_PER_DAY;
};

export const snapStepPx = (column: DOMRect) => (column.height / MINUTES_PER_DAY) * SNAP_MINUTES;
