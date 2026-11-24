import { cn } from "@zaped/ui/lib/utils";
import { useId, type ComponentProps, type ReactNode } from "react";

const SKY_PATHS = {
  ray: "M3 97L93 72.0002L177 72L267 97H3Z",
  cloudFarLeft:
    "M12.418 -12.9639C-4.55853 -14.4758 -19.0652 -1.90481 -19.9837 15.1141C-20.2401 19.8662 -19.4084 24.462 -17.709 28.6521C-21.4407 29.441 -24.2979 32.6214 -24.5162 36.6665C-24.7834 41.6174 -20.9965 45.9875 -16.0578 46.4273L68.8927 53.9925C72.5966 54.3224 75.7617 51.5796 75.9621 47.8664C75.9631 47.8474 75.9632 47.8284 75.9641 47.8094C77.254 47.6638 78.2757 46.6197 78.3488 45.2641C78.4323 43.7169 77.2489 42.3513 75.7056 42.2138C75.0682 42.1571 74.471 42.3215 73.9814 42.6398C72.8539 41.4784 71.3281 40.6981 69.6183 40.5458C69.2217 40.5105 68.8315 40.5126 68.4502 40.5451C68.318 35.7165 65.4103 31.4226 61.2055 29.3717C61.2385 29.0987 61.2658 28.823 61.2809 28.5438C61.6483 21.7363 56.4412 15.7274 49.6506 15.1227C46.6005 14.851 43.7513 15.7181 41.5028 17.3703C40.7414 1.71462 28.3152 -11.5482 12.418 -12.9639Z",
  cloudFarRight:
    "M252.041 -21.161C258.183 -22.5789 263.313 -19.3266 264.559 -13.6937C265.405 -15.0952 266.784 -16.1995 268.343 -16.5593C270.915 -17.153 273 -15.4942 273 -12.8544C273 -10.7587 271.685 -8.67629 269.857 -7.60902C271.814 -5.75253 273 -3.01037 273 0.290159C273 7.43669 267.443 14.535 260.522 16.3126L260.192 16.3928L197.315 30.9091V30.8847C193.085 31.5544 189.747 28.7097 189.747 24.291C189.747 23.854 189.779 23.4173 189.842 22.9839C188.715 22.2577 188 20.9563 188 19.3174C188 16.3474 190.346 13.3978 193.24 12.7297C195.059 12.3098 196.662 12.8916 197.601 14.1194C197.699 14.0931 197.798 14.0671 197.897 14.0442C199.997 13.5593 201.913 13.9331 203.358 14.9388C204.999 11.8332 207.936 9.33691 211.288 8.56304C211.343 8.55034 211.398 8.54061 211.452 8.52894C212.581 0.158735 219.376 -7.64502 227.589 -9.54132C232.226 -10.6117 236.411 -9.59055 239.379 -7.08638C240.315 -13.6161 245.628 -19.6803 252.041 -21.161Z",
  cloudNearRight:
    "M250.543 57.1595C252.829 57.6039 254.682 59.8507 254.685 62.1795C254.74 62.1887 254.795 62.1969 254.85 62.2076C255.436 62.3216 256.003 62.5169 256.539 62.7772C256.531 62.6966 256.527 62.6156 256.527 62.5345C256.527 61.2764 257.528 60.4509 258.763 60.6909C259.998 60.931 261 62.1458 261 63.404C261 64.4033 260.367 65.1274 259.488 65.2634C260.429 66.5467 261 68.0949 261 69.6686C261 73.1284 258.247 75.3979 254.85 74.7379C254.492 74.6683 254.141 74.5671 253.8 74.4409L237.72 71.3153C237.402 71.3132 237.075 71.2827 236.74 71.2176C236.405 71.1526 236.078 71.0558 235.76 70.9344L232.058 70.2148C231.676 70.249 231.273 70.23 230.856 70.1491C230.44 70.0681 230.036 69.9303 229.654 69.7475L226.86 69.2043V69.1584C226.747 69.1522 226.633 69.1407 226.516 69.118C225.127 68.848 224 67.4818 224 66.0664C224 64.6753 225.088 63.756 226.444 63.981C226.797 61.8923 228.638 60.6057 230.856 61.0368C231.412 61.1449 231.944 61.3515 232.435 61.6357C233.291 60.6361 234.593 60.0841 236.082 60.1884C236.785 57.0607 239.638 55.1716 243.054 55.8355C244.652 56.1463 246.129 56.9682 247.318 58.1039C248.078 57.2935 249.24 56.9062 250.543 57.1595Z",
  cloudNearLeft:
    "M4.45676 70.1595C2.17067 70.6039 0.31765 72.8507 0.314565 75.1795C0.259882 75.1887 0.204711 75.1969 0.149682 75.2076C-0.436215 75.3216 -1.00262 75.5169 -1.53941 75.7772C-1.53127 75.6966 -1.52696 75.6156 -1.52694 75.5345C-1.52694 74.2764 -2.52837 73.4509 -3.76341 73.6909C-4.99848 73.931 -5.99987 75.1458 -5.99987 76.404C-5.99971 77.4033 -5.36709 78.1274 -4.48812 78.2634C-5.42877 79.5467 -5.99987 81.0949 -5.99987 82.6686C-5.99975 86.1284 -3.24653 88.3979 0.149682 87.7379C0.50786 87.6683 0.85893 87.5671 1.20033 87.4409L17.2802 84.3153C17.598 84.3132 17.9252 84.2827 18.2599 84.2176C18.5946 84.1526 18.922 84.0558 19.2396 83.9344L22.9418 83.2148C23.3245 83.249 23.7274 83.23 24.1439 83.1491C24.5604 83.0681 24.9635 82.9303 25.3461 82.7475L28.1404 82.2043V82.1584C28.2528 82.1522 28.3671 82.1407 28.4836 82.118C29.873 81.848 30.9999 80.4818 31 79.0664C31 77.6753 29.9119 76.756 28.5555 76.981C28.2026 74.8923 26.3618 73.6057 24.1439 74.0368C23.5882 74.1449 23.056 74.3515 22.5651 74.6357C21.7094 73.6361 20.4073 73.0841 18.9175 73.1884C18.2151 70.0607 15.3617 68.1716 11.9465 68.8355C10.3477 69.1463 8.87142 69.9682 7.68156 71.1039C6.9221 70.2935 5.75974 69.9062 4.45676 70.1595Z",
} as const;

const cloud = { stopColor: "var(--notice-cloud)" };
const fade = { stopColor: "var(--notice-cloud-fade)" };
const ray = { stopColor: "var(--notice-ray)" };

function NoticeSky({ className }: { className?: string }) {
  const id = useId();
  const ref = (name: string) => `url(#${id}-${name})`;

  return (
    <svg
      data-slot="notice-sky"
      aria-hidden="true"
      viewBox="2 1 265 100"
      preserveAspectRatio="xMidYMin slice"
      className={cn("absolute inset-0 size-full", className)}
    >
      <defs>
        <linearGradient
          id={`${id}-ray`}
          x1="135"
          y1="72"
          x2="135"
          y2="101.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop style={ray} />
          <stop offset="1" style={fade} />
        </linearGradient>
        <linearGradient
          id={`${id}-far-left`}
          x1="-18.09"
          y1="38.27"
          x2="70.68"
          y2="17.17"
          gradientUnits="userSpaceOnUse"
        >
          <stop style={fade} />
          <stop offset="1" style={cloud} />
        </linearGradient>
        <linearGradient
          id={`${id}-far-right`}
          x1="192"
          y1="30.5"
          x2="264.3"
          y2="-7.19"
          gradientUnits="userSpaceOnUse"
        >
          <stop style={cloud} />
          <stop offset="1" style={fade} />
        </linearGradient>
        <linearGradient
          id={`${id}-near-right`}
          x1="225.74"
          y1="68.46"
          x2="253.25"
          y2="56.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop style={cloud} />
          <stop offset="1" style={fade} />
        </linearGradient>
        <linearGradient
          id={`${id}-near-left`}
          x1="29.26"
          y1="81.46"
          x2="7.38"
          y2="69.31"
          gradientUnits="userSpaceOnUse"
        >
          <stop style={cloud} />
          <stop offset="1" style={fade} />
        </linearGradient>
      </defs>
      <path d={SKY_PATHS.ray} fill={ref("ray")} />
      <path d={SKY_PATHS.cloudFarLeft} fill={ref("far-left")} />
      <path d={SKY_PATHS.cloudFarRight} fill={ref("far-right")} />
      <path d={SKY_PATHS.cloudNearRight} fill={ref("near-right")} />
      <path d={SKY_PATHS.cloudNearLeft} fill={ref("near-left")} />
    </svg>
  );
}

function NoticeArtAppTile({
  mark,
  badge,
  className,
  ...props
}: ComponentProps<"div"> & { mark: ReactNode; badge?: ReactNode }) {
  return (
    <div
      data-slot="notice-art-app-tile"
      className={cn("relative size-11 drop-shadow-md [&>img]:size-full", className)}
      {...props}
    >
      {mark}
      {badge && (
        <span className="absolute right-0 bottom-0 grid size-5 translate-x-1/3 translate-y-1/3 place-items-center rounded-full bg-(--notice-panel) text-blue-base shadow-sm [&>svg]:size-3">
          {badge}
        </span>
      )}
    </div>
  );
}

const flipTones = {
  brand: "bg-blue-base",
  warning: "bg-orange-base",
} as const;

function NoticeArtFlipBoard({
  cells,
  tone = "brand",
  className,
  ...props
}: ComponentProps<"div"> & { cells: string[]; tone?: keyof typeof flipTones }) {
  return (
    <div
      data-slot="notice-art-flip-board"
      className={cn("relative inline-flex gap-0.5 rounded-md p-0.5", flipTones[tone], className)}
      {...props}
    >
      {cells.map((cell, index) => (
        <span
          key={`${index}-${cell}`}
          className="relative grid h-8.5 min-w-8.5 place-items-center rounded-sm bg-(--notice-panel) px-1.5 text-[21px] leading-none font-bold tracking-tight text-(--notice-panel-ink)"
        >
          {cell}
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-1/2 h-px bg-(--notice-seam) mix-blend-multiply"
          />
        </span>
      ))}
      <span
        aria-hidden="true"
        className="absolute top-1 left-full ml-0.5 h-4 w-1 rounded-xs bg-[repeating-linear-gradient(#262626_0_1px,#3a3a3a_1px_1.5px)]"
      />
    </div>
  );
}

export { NoticeArtAppTile, NoticeArtFlipBoard, NoticeSky };
