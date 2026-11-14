import { useId, type SVGProps } from "react";

function AvatarUserIcon(props: SVGProps<SVGSVGElement>) {
  const clipId = useId();

  return (
    <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" {...props}>
      <g fill="#fff" clipPath={`url(#${clipId})`}>
        <ellipse cx={40} cy={78} fillOpacity={0.72} rx={32} ry={24} />
        <circle cx={40} cy={32} r={16} opacity={0.9} />
      </g>
      <defs>
        <clipPath id={clipId}>
          <rect width={80} height={80} rx={40} fill="#fff" />
        </clipPath>
      </defs>
    </svg>
  );
}

function AvatarCompanyIcon(props: SVGProps<SVGSVGElement>) {
  const clipId = useId();
  const backBlurId = useId();
  const frontBlurId = useId();

  return (
    <svg viewBox="0 0 56 56" fill="none" aria-hidden="true" {...props}>
      <g clipPath={`url(#${clipId})`}>
        <rect width={56} height={56} rx={28} className="fill-input" />
        <g filter={`url(#${backBlurId})`} opacity={0.48}>
          <path
            fill="#fff"
            d="M7 24.9a2.8 2.8 0 012.8-2.8h21a2.8 2.8 0 012.8 2.8v49a2.8 2.8 0 01-2.8 2.8h-21A2.8 2.8 0 017 73.9v-49z"
          />
        </g>
        <path
          className="fill-input"
          d="M12.6 28.7a.7.7 0 01.7-.7h4.2a.7.7 0 01.7.7v4.2a.7.7 0 01-.7.7h-4.2a.7.7 0 01-.7-.7v-4.2zm0 9.8a.7.7 0 01.7-.7h4.2a.7.7 0 01.7.7v4.2a.7.7 0 01-.7.7h-4.2a.7.7 0 01-.7-.7v-4.2zm0 9.8a.7.7 0 01.7-.7h4.2a.7.7 0 01.7.7v4.2a.7.7 0 01-.7.7h-4.2a.7.7 0 01-.7-.7v-4.2z"
        />
        <g filter={`url(#${frontBlurId})`}>
          <path
            fill="#fff"
            fillOpacity={0.8}
            d="M21 14a2.8 2.8 0 012.8-2.8h21a2.8 2.8 0 012.8 2.8v49a2.8 2.8 0 01-2.8 2.8h-21A2.8 2.8 0 0121 63V14z"
          />
        </g>
        <path
          className="fill-input"
          d="M26.6 17.8a.7.7 0 01.7-.7h4.2a.7.7 0 01.7.7V22a.7.7 0 01-.7.7h-4.2a.7.7 0 01-.7-.7v-4.2zm0 9.8a.7.7 0 01.7-.7h4.2a.7.7 0 01.7.7v4.2a.7.7 0 01-.7.7h-4.2a.7.7 0 01-.7-.7v-4.2zm0 9.8a.7.7 0 01.7-.7h4.2a.7.7 0 01.7.7v4.2a.7.7 0 01-.7.7h-4.2a.7.7 0 01-.7-.7v-4.2zm0 9.8a.7.7 0 01.7-.7h4.2a.7.7 0 01.7.7v4.2a.7.7 0 01-.7.7h-4.2a.7.7 0 01-.7-.7v-4.2zm9.8-29.4a.7.7 0 01.7-.7h4.2a.7.7 0 01.7.7V22a.7.7 0 01-.7.7h-4.2a.7.7 0 01-.7-.7v-4.2zm0 9.8a.7.7 0 01.7-.7h4.2a.7.7 0 01.7.7v4.2a.7.7 0 01-.7.7h-4.2a.7.7 0 01-.7-.7v-4.2zm0 9.8a.7.7 0 01.7-.7h4.2a.7.7 0 01.7.7v4.2a.7.7 0 01-.7.7h-4.2a.7.7 0 01-.7-.7v-4.2zm0 9.8a.7.7 0 01.7-.7h4.2a.7.7 0 01.7.7v4.2a.7.7 0 01-.7.7h-4.2a.7.7 0 01-.7-.7v-4.2z"
        />
      </g>
      <defs>
        <filter
          id={backBlurId}
          x={3}
          y={18.1}
          width={34.6}
          height={62.6}
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity={0} result="background" />
          <feGaussianBlur in="background" stdDeviation={2} />
          <feComposite in2="SourceAlpha" operator="in" result="blur" />
          <feBlend in="SourceGraphic" in2="blur" result="shape" />
        </filter>
        <filter
          id={frontBlurId}
          x={13}
          y={3.2}
          width={42.6}
          height={70.6}
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity={0} result="background" />
          <feGaussianBlur in="background" stdDeviation={4} />
          <feComposite in2="SourceAlpha" operator="in" result="blur" />
          <feBlend in="SourceGraphic" in2="blur" result="shape" />
          <feColorMatrix
            in="SourceAlpha"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="alpha"
          />
          <feOffset dy={4} />
          <feGaussianBlur stdDeviation={2} />
          <feComposite in2="alpha" k2={-1} k3={1} operator="arithmetic" />
          <feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.25 0" />
          <feBlend in2="shape" result="innerShadow" />
        </filter>
        <clipPath id={clipId}>
          <rect width={56} height={56} rx={28} fill="#fff" />
        </clipPath>
      </defs>
    </svg>
  );
}

export { AvatarCompanyIcon, AvatarUserIcon };
