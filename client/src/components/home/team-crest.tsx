import { useId } from "react";

import { cn } from "@/lib/utils";

type CrestTone = "gold" | "navy";

const tones: Record<CrestTone, { outer: string; inner: string; stroke: string; text: string }> = {
  gold: {
    outer: "#0a1a3d",
    inner: "#f6b325",
    stroke: "#fde68a",
    text: "#0a1a3d",
  },
  navy: {
    outer: "#f6b325",
    inner: "#0f2a63",
    stroke: "#fde68a",
    text: "#fde68a",
  },
};

export function TeamCrest({
  name,
  short,
  tone = "gold",
  className,
}: {
  name: string;
  short: string;
  tone?: CrestTone;
  className?: string;
}) {
  const uniqueId = useId().replace(/:/g, "");
  const palette = tones[tone];

  return (
    <svg
      viewBox="0 0 80 92"
      role="img"
      aria-label={`${name} crest`}
      className={cn("h-16 w-[58px] drop-shadow-[0_10px_18px_rgba(0,0,0,0.35)]", className)}
    >
      <defs>
        <linearGradient id={`${uniqueId}-fill`} x1="14" y1="8" x2="66" y2="84" gradientUnits="userSpaceOnUse">
          <stop stopColor={palette.inner} />
          <stop offset="1" stopColor={tone === "gold" ? "#fb6a12" : "#081a40"} />
        </linearGradient>
        <linearGradient id={`${uniqueId}-shine`} x1="40" y1="4" x2="40" y2="46" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" stopOpacity="0.4" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      <path
        d="M40 2 8 13v28c0 24 14 37 32 47 18-10 32-23 32-47V13Z"
        fill={palette.outer}
        stroke={palette.stroke}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M40 8 14 17v24c0 20 11 31 26 40 15-9 26-20 26-40V17Z"
        fill={`url(#${uniqueId}-fill)`}
        stroke={palette.stroke}
        strokeWidth="1.5"
        strokeOpacity="0.7"
      />
      <path d="M40 8 14 17c0 12 9 21 26 27 17-6 26-15 26-27Z" fill={`url(#${uniqueId}-shine)`} />

      <g transform="translate(40 44)">
        <path
          d="M0 -17l3.6 7.6 8.4.9-6.3 5.7 1.8 8.3L0 1.5l-7.5 3.9 1.8-8.3-6.3-5.7 8.4-.9Z"
          fill={palette.text}
          opacity="0.9"
        />
      </g>
      <text
        x="40"
        y="76"
        textAnchor="middle"
        fill={palette.text}
        fontFamily="'Barlow Condensed', sans-serif"
        fontSize="17"
        fontWeight="700"
        letterSpacing="1.5"
      >
        {short}
      </text>
    </svg>
  );
}
