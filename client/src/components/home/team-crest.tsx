import { useId } from "react";

import { cn } from "@/lib/utils";

type CrestTone = "gold" | "navy";

const tones: Record<CrestTone, { outer: string; innerTop: string; innerBottom: string; stroke: string; text: string; badge: string }> = {
  gold: {
    outer: "#0A0A0A",
    innerTop: "#1C1C1A",
    innerBottom: "#0A0A0A",
    stroke: "#B7F24D",
    text: "#FFFFFF",
    badge: "#B7F24D",
  },
  navy: {
    outer: "#F6F6F4",
    innerTop: "#FFFFFF",
    innerBottom: "#EEEEEC",
    stroke: "#0A0A0A",
    text: "#0A0A0A",
    badge: "#0A0A0A",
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
      className={cn("h-14 w-[50px]", className)}
    >
      <defs>
        <linearGradient id={`${uniqueId}-fill`} x1="14" y1="8" x2="66" y2="84" gradientUnits="userSpaceOnUse">
          <stop stopColor={palette.innerTop} />
          <stop offset="1" stopColor={palette.innerBottom} />
        </linearGradient>
      </defs>

      <path
        d="M40 2 8 13v28c0 24 14 37 32 47 18-10 32-23 32-47V13Z"
        fill={palette.outer}
        stroke={palette.stroke}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M40 9 15 18v23c0 19 10 29 25 38 15-9 25-19 25-38V18Z"
        fill={`url(#${uniqueId}-fill)`}
        stroke={palette.stroke}
        strokeWidth="1"
        strokeOpacity="0.45"
      />

      <g transform="translate(40 36)">
        <circle cx="0" cy="0" r="8" fill={palette.badge} />
        <path d="M-3 -3 3 3M3 -3 -3 3" stroke={tone === "gold" ? "#0A0A0A" : "#B7F24D"} strokeWidth="1.6" strokeLinecap="round" />
      </g>
      <text
        x="40"
        y="68"
        textAnchor="middle"
        fill={palette.text}
        fontFamily="Sora, Manrope, sans-serif"
        fontSize="14"
        fontWeight="800"
        letterSpacing="1.2"
      >
        {short.slice(0, 4).toUpperCase()}
      </text>
    </svg>
  );
}
