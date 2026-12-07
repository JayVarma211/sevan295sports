export type Tone = "flame" | "amber" | "sky" | "emerald" | "violet" | "navy";

export const toneIcon: Record<Tone, string> = {
  flame: "bg-accent/20 text-ink ring-ink/10",
  amber: "bg-surface text-ink ring-line",
  sky: "bg-surface text-ink ring-line",
  emerald: "bg-accent/20 text-ink ring-ink/10",
  violet: "bg-surface text-ink ring-line",
  navy: "bg-ink text-white ring-ink/10",
};

export const toneGradient: Record<Tone, string> = {
  flame: "from-ink to-[#262624]",
  amber: "from-ink to-[#262624]",
  sky: "from-[#1A1A18] to-ink",
  emerald: "from-ink to-[#262624]",
  violet: "from-ink to-[#262624]",
  navy: "from-ink to-black",
};

export const toneDot: Record<Tone, string> = {
  flame: "bg-accent",
  amber: "bg-ink",
  sky: "bg-ink-soft",
  emerald: "bg-accent",
  violet: "bg-ink",
  navy: "bg-ink",
};