import { cn } from "@zaped/ui/lib/utils";
import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type PointerEvent,
} from "react";

const SNAP = 60;
const OVERDRAG = 36;

type SwipeRowState = {
  open: boolean;
  setOpen: (open: boolean) => void;
  width: number;
  setWidth: (width: number) => void;
};

const SwipeRowContext = createContext<SwipeRowState | null>(null);

function useSwipeRow() {
  const ctx = useContext(SwipeRowContext);
  if (!ctx) throw new Error("SwipeRow parts must be used inside SwipeRow");
  return ctx;
}

function SwipeRow({
  className,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...props
}: ComponentProps<"div"> & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [inner, setInner] = useState(defaultOpen);
  const [width, setWidth] = useState(0);
  const open = openProp ?? inner;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInner(next);
    if (next !== open) onOpenChange?.(next);
  };

  return (
    <SwipeRowContext.Provider value={{ open, setOpen, width, setWidth }}>
      <div
        data-slot="swipe-row"
        data-open={open || undefined}
        className={cn("relative overflow-hidden", className)}
        {...props}
      />
    </SwipeRowContext.Provider>
  );
}

function SwipeRowContent({
  className,
  style,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onClickCapture,
  ...props
}: ComponentProps<"div">) {
  const { open, setOpen, width } = useSwipeRow();
  const [drag, setDrag] = useState<number | null>(null);
  const start = useRef<{ x: number; y: number; base: number; id: number } | null>(null);
  const moved = useRef(false);

  const offset = drag ?? (open ? -width : 0);

  const end = (e: PointerEvent<HTMLDivElement>) => {
    if (drag !== null) setOpen(drag < -SNAP);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDrag(null);
    start.current = null;
  };

  return (
    <div
      data-slot="swipe-row-content"
      data-dragging={drag !== null || undefined}
      style={{ ...style, transform: offset ? `translateX(${offset}px)` : undefined }}
      className={cn(
        "relative z-1 touch-pan-y bg-background transition-transform duration-300 ease-out data-dragging:transition-none",
        className,
      )}
      onPointerDown={(e) => {
        onPointerDown?.(e);
        if (start.current || !width) return;
        moved.current = false;
        start.current = { x: e.clientX, y: e.clientY, base: open ? -width : 0, id: e.pointerId };
      }}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        const s = start.current;
        if (!s || s.id !== e.pointerId) return;
        const dx = e.clientX - s.x;
        if (drag === null) {
          if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - s.y)) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          moved.current = true;
        }
        setDrag(Math.min(0, Math.max(-(width + OVERDRAG), s.base + dx)));
      }}
      onPointerUp={(e) => {
        onPointerUp?.(e);
        end(e);
      }}
      onPointerCancel={(e) => {
        onPointerCancel?.(e);
        end(e);
      }}
      onClickCapture={(e) => {
        onClickCapture?.(e);
        if (moved.current || open) {
          e.preventDefault();
          e.stopPropagation();
          moved.current = false;
          if (open && drag === null) setOpen(false);
        }
      }}
      {...props}
    />
  );
}

function SwipeRowActions({ className, ...props }: ComponentProps<"div">) {
  const { setWidth } = useSwipeRow();
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.offsetWidth);
    const observer = new ResizeObserver(() => setWidth(el.offsetWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, [setWidth]);

  return (
    <div
      ref={ref}
      data-slot="swipe-row-actions"
      className={cn("absolute inset-y-0 right-0 flex", className)}
      {...props}
    />
  );
}

const actionTones = {
  brand: "bg-brand",
  orange: "bg-orange-base",
  destructive: "bg-destructive",
} as const;

function SwipeRowAction({
  className,
  tone = "brand",
  type = "button",
  ...props
}: ComponentProps<"button"> & { tone?: keyof typeof actionTones }) {
  return (
    <button
      data-slot="swipe-row-action"
      type={type}
      className={cn(
        "flex w-18 cursor-pointer flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-white outline-none select-none focus-visible:inset-ring-2 focus-visible:inset-ring-white/60 [&>svg]:size-5",
        actionTones[tone],
        className,
      )}
      {...props}
    />
  );
}

export { SwipeRow, SwipeRowAction, SwipeRowActions, SwipeRowContent };
