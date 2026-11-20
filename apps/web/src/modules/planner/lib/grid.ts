import { HOUR_HEIGHT_PX, MINUTES_PER_HOUR, SNAP_MINUTES } from "../constants";

export const snap = (minutes: number) => Math.round(minutes / SNAP_MINUTES) * SNAP_MINUTES;

export const snapDown = (minutes: number) => Math.floor(minutes / SNAP_MINUTES) * SNAP_MINUTES;

export const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export const minutesAt = (element: HTMLElement, y: number) =>
  ((y - element.getBoundingClientRect().top) / HOUR_HEIGHT_PX) * MINUTES_PER_HOUR;
