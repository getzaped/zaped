function ControlShadow({ id }: { id: string }) {
  return (
    <defs>
      <filter
        id={id}
        x="1.5"
        y="3.5"
        width="17"
        height="17"
        filterUnits="userSpaceOnUse"
        colorInterpolationFilters="sRGB"
      >
        <feFlood floodOpacity="0" result="background" />
        <feColorMatrix
          in="SourceAlpha"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          result="alpha"
        />
        <feOffset dy="2" />
        <feGaussianBlur stdDeviation="1" />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0.105882 0 0 0 0 0.109804 0 0 0 0 0.113725 0 0 0 0.12 0"
        />
        <feBlend mode="normal" in2="background" result="shadow" />
        <feBlend mode="normal" in="SourceGraphic" in2="shadow" result="shape" />
      </filter>
    </defs>
  );
}

export { ControlShadow };
