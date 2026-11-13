import { RiSipLine } from "@remixicon/react";
import { Button } from "@zaped/ui/components/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@zaped/ui/components/input-group";
import { cn } from "@zaped/ui/lib/utils";
import {
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

type Hsv = { h: number; s: number; v: number };
type Rgb = { r: number; g: number; b: number };

const HUE_MAX = 360;
const STEP = 0.01;
const BIG_STEP = 0.1;
const HUE_STEP = 1;
const HUE_BIG_STEP = 10;

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

function hsvToRgb({ h, s, v }: Hsv): Rgb {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return { r: f(5), g: f(3), b: f(1) };
}

function rgbToHsv({ r, g, b }: Rgb, hue = 0): Hsv {
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  let h = hue;
  if (d > 1e-6) {
    if (max === r) h = 60 * (((g - b) / d) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
    if (h < 0) h += HUE_MAX;
  }
  return { h, s: max === 0 ? 0 : d / max, v: max };
}

function hslToRgb(h: number, s: number, l: number): Rgb {
  const k = (n: number) => (n + h / 30) % 12;
  const c = s * Math.min(l, 1 - l);
  const f = (n: number) => l - c * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return { r: f(0), g: f(8), b: f(4) };
}

const fromLinear = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function oklchToRgb(lightness: number, chroma: number, hue: number): Rgb {
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const b = chroma * Math.sin((hue * Math.PI) / 180);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return {
    r: clamp(fromLinear(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s)),
    g: clamp(fromLinear(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s)),
    b: clamp(fromLinear(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)),
  };
}

const byteHex = (c: number) =>
  Math.round(clamp(c) * 255)
    .toString(16)
    .padStart(2, "0");

function toHex(hsv: Hsv) {
  const { r, g, b } = hsvToRgb(hsv);
  return `#${byteHex(r)}${byteHex(g)}${byteHex(b)}`;
}

const PATTERNS = {
  HEX: /^#?([0-9a-f]{3}|[0-9a-f]{6})$/,
  RGB: /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)[^)]*\)$/,
  HSL: /^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%?[\s,]+([\d.]+)%?[^)]*\)$/,
  OKLCH: /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?[^)]*\)$/,
} as const;

function parseColor(input: string, hue = 0): Hsv | null {
  const text = input.trim().toLowerCase();
  let match = PATTERNS.HEX.exec(text);
  if (match?.[1]) {
    const digits =
      match[1].length === 3
        ? match[1]
            .split("")
            .map((d) => d + d)
            .join("")
        : match[1];
    const channel = (i: number) => parseInt(digits.slice(i, i + 2), 16) / 255;
    return rgbToHsv({ r: channel(0), g: channel(2), b: channel(4) }, hue);
  }
  match = PATTERNS.RGB.exec(text);
  if (match) {
    const [, r, g, b] = match.map(Number);
    return rgbToHsv(
      { r: clamp((r ?? 0) / 255), g: clamp((g ?? 0) / 255), b: clamp((b ?? 0) / 255) },
      hue,
    );
  }
  match = PATTERNS.HSL.exec(text);
  if (match) {
    const h = Number(match[1]) % HUE_MAX;
    const next = rgbToHsv(
      hslToRgb(h, clamp(Number(match[2]) / 100), clamp(Number(match[3]) / 100)),
      h,
    );
    return { ...next, h };
  }
  match = PATTERNS.OKLCH.exec(text);
  if (match) {
    const lightness = match[2] ? Number(match[1]) / 100 : Number(match[1]);
    return rgbToHsv(oklchToRgb(clamp(lightness), Number(match[3]), Number(match[4])), hue);
  }
  return null;
}

const subscribe = () => () => {};

type EyeDropperConstructor = new () => { open: () => Promise<{ sRGBHex: string }> };

function useEyeDropper() {
  return useSyncExternalStore(
    subscribe,
    () => "EyeDropper" in window,
    () => false,
  );
}

function usePad(onMove: (x: number, y: number) => void) {
  const pointer = useRef<number | null>(null);
  const read = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    onMove(
      clamp((event.clientX - box.left) / box.width),
      clamp((event.clientY - box.top) / box.height),
    );
  };
  const release = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerId === pointer.current) pointer.current = null;
  };
  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.button !== 0 || pointer.current !== null) return;
      pointer.current = event.pointerId;
      event.currentTarget.setPointerCapture(event.pointerId);
      read(event);
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      if (event.pointerId === pointer.current) read(event);
    },
    onPointerUp: release,
    onPointerCancel: release,
  };
}

const ARROWS: Record<string, [number, number]> = {
  ArrowRight: [1, 0],
  ArrowLeft: [-1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
};

const thumb =
  "absolute size-4 -translate-1/2 rounded-full bg-(--thumb) shadow-[0_0_0_2px_white,0_1px_3px_rgb(0_0_0/0.4)] outline-none focus-visible:shadow-[0_0_0_2px_white,var(--shadow-focus)]";

function ColorPicker({
  className,
  value,
  onValueChange,
  label = "Colour",
}: {
  className?: string;
  value: string;
  onValueChange: (hex: string) => void;
  label?: string;
}) {
  const [hsv, setHsv] = useState<Hsv>(() => parseColor(value) ?? { h: 220, s: 0.8, v: 1 });
  const [synced, setSynced] = useState(value);
  const [draft, setDraft] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);
  const canPick = useEyeDropper();

  if (value !== synced) {
    setSynced(value);
    if (value.toLowerCase() !== toHex(hsv)) {
      const next = parseColor(value, hsv.h);
      if (next) setHsv(next);
    }
  }

  const hex = toHex(hsv);
  const pure = `hsl(${hsv.h} 100% 50%)`;

  const commit = (next: Hsv) => {
    setHsv(next);
    const nextHex = toHex(next);
    if (nextHex !== hex) onValueChange(nextHex);
  };

  const areaPad = usePad((x, y) => commit({ ...hsv, s: x, v: 1 - y }));
  const huePad = usePad((x) => commit({ ...hsv, h: clamp(x * HUE_MAX, 0, HUE_MAX - 0.1) }));

  const onAreaKey = (event: KeyboardEvent) => {
    const arrow = ARROWS[event.key];
    if (!arrow) return;
    event.preventDefault();
    const step = event.shiftKey ? BIG_STEP : STEP;
    commit({ ...hsv, s: clamp(hsv.s + arrow[0] * step), v: clamp(hsv.v + arrow[1] * step) });
  };

  const onHueKey = (event: KeyboardEvent) => {
    const arrow = ARROWS[event.key];
    if (!arrow) return;
    event.preventDefault();
    const step = (event.shiftKey ? HUE_BIG_STEP : HUE_STEP) * (arrow[0] || arrow[1]);
    commit({ ...hsv, h: clamp(hsv.h + step, 0, HUE_MAX - 0.1) });
  };

  const submitDraft = () => {
    if (draft === null) return;
    const next = parseColor(draft, hsv.h);
    if (!next) {
      setInvalid(true);
      return;
    }
    commit(next);
    setDraft(null);
    setInvalid(false);
  };

  const pickFromScreen = () => {
    const Dropper = (window as unknown as { EyeDropper: EyeDropperConstructor }).EyeDropper;
    new Dropper()
      .open()
      .then((result) => {
        const next = parseColor(result.sRGBHex, hsv.h);
        if (next) commit(next);
      })
      .catch(() => {});
  };

  return (
    <div
      data-slot="color-picker"
      style={{ "--picker-hue": pure, "--picker-color": hex } as CSSProperties}
      className={cn("flex w-60 flex-col gap-3", className)}
    >
      <div
        data-slot="color-picker-area"
        className="relative h-36 cursor-crosshair touch-none rounded-lg bg-[image:linear-gradient(to_top,#000,transparent),linear-gradient(to_right,#fff,var(--picker-hue))] inset-ring inset-ring-black/5"
        {...areaPad}
      >
        <div
          role="slider"
          tabIndex={0}
          aria-label={`${label} saturation and brightness`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(hsv.s * 100)}
          aria-valuetext={`Saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%`}
          onKeyDown={onAreaKey}
          style={
            {
              left: `${hsv.s * 100}%`,
              top: `${(1 - hsv.v) * 100}%`,
              "--thumb": hex,
            } as CSSProperties
          }
          className={thumb}
        />
      </div>
      <div
        data-slot="color-picker-hue"
        className="relative h-3 cursor-pointer touch-none rounded-full bg-[image:linear-gradient(to_right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)]"
        {...huePad}
      >
        <div
          role="slider"
          tabIndex={0}
          aria-label={`${label} hue`}
          aria-valuemin={0}
          aria-valuemax={HUE_MAX}
          aria-valuenow={Math.round(hsv.h)}
          onKeyDown={onHueKey}
          style={{ left: `${(hsv.h / HUE_MAX) * 100}%`, "--thumb": pure } as CSSProperties}
          className={cn(thumb, "top-1/2")}
        />
      </div>
      <div className="flex items-center gap-2">
        <InputGroup size="sm" className="flex-1">
          <InputGroupAddon>
            <span className="size-3.5 rounded-full bg-(--picker-color) inset-ring inset-ring-black/10" />
          </InputGroupAddon>
          <InputGroupInput
            value={draft ?? hex}
            spellCheck={false}
            autoComplete="off"
            aria-label={`${label} value`}
            aria-invalid={invalid || undefined}
            onChange={(event) => {
              setDraft(event.target.value);
              setInvalid(false);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                submitDraft();
              }
            }}
            onBlur={() => {
              submitDraft();
              setDraft(null);
              setInvalid(false);
            }}
            className="font-mono uppercase"
          />
        </InputGroup>
        {canPick && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Pick a colour from the screen"
            onClick={pickFromScreen}
          >
            <RiSipLine />
          </Button>
        )}
      </div>
    </div>
  );
}

export { ColorPicker, parseColor, toHex };
