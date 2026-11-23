import { create } from "zustand";

type EventDisclosureState = {
  openId: string | null;
  setOpenId: (openId: string | null) => void;
};

export const useEventDisclosure = create<EventDisclosureState>((set) => ({
  openId: null,
  setOpenId: (openId) => set({ openId }),
}));

export function closeEventDisclosure() {
  const { openId, setOpenId } = useEventDisclosure.getState();
  if (openId === null) return false;
  setOpenId(null);
  return true;
}
