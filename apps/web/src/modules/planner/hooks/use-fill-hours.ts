import { useEffect, type RefObject } from "react";

import { HOUR_HEIGHT_PX, HOURS_PER_DAY } from "../constants";

const HEADER_SELECTOR = "[data-slot=time-grid-header]";

export function useFillHours(grid: RefObject<HTMLDivElement | null>, enabled: boolean) {
  useEffect(() => {
    const element = grid.current;
    if (!element || !enabled) return;
    const header = element.querySelector<HTMLElement>(HEADER_SELECTOR);
    const update = () => {
      const available = element.clientHeight - (header?.offsetHeight ?? 0);
      const hour = Math.max(HOUR_HEIGHT_PX, Math.floor((available / HOURS_PER_DAY) * 100) / 100);
      element.style.setProperty("--hour", `${hour}px`);
    };
    const observer = new ResizeObserver(update);
    observer.observe(element);
    if (header) observer.observe(header);
    return () => {
      observer.disconnect();
      element.style.removeProperty("--hour");
    };
  }, [grid, enabled]);
}
