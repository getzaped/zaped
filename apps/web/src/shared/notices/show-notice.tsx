import { toast } from "@zaped/ui/components/sonner";
import type { ReactElement } from "react";

import { NOTICE_DISMISSED_PREFIX } from "./constants";

export function showNotice(id: string, render: (dismiss: () => void) => ReactElement) {
  toast.custom((toastId) => render(() => toast.dismiss(toastId)), { id, duration: Infinity });
}

export const hideNotice = (id: string) => toast.dismiss(id);

export function isNoticeDismissed(id: string) {
  try {
    return sessionStorage.getItem(NOTICE_DISMISSED_PREFIX + id) !== null;
  } catch {
    return false;
  }
}

export function rememberNoticeDismissed(id: string) {
  try {
    sessionStorage.setItem(NOTICE_DISMISSED_PREFIX + id, "1");
  } catch {
    return;
  }
}
