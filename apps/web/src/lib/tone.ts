export type Tone = "flame" | "amber" | "sky" | "emerald" | "violet" | "navy";

export const toneIcon: Record<Tone, string> = {
  flame: "bg-flame-500/10 text-flame-600 ring-flame-500/20",
  amber: "bg-amber-400/10 text-amber-600 ring-amber-400/25",
  sky: "bg-sky-400/10 text-sky-600 ring-sky-400/25",
  emerald: "bg-emerald-400/10 text-emerald-600 ring-emerald-400/25",
  violet: "bg-violet-400/10 text-violet-600 ring-violet-400/25",
  navy: "bg-navy-50 text-navy-600 ring-navy-200",
};

export const toneGradient: Record<Tone, string> = {
  flame: "from-flame-500 to-flame-700",
  amber: "from-amber-400 to-orange-600",
  sky: "from-sky-400 to-blue-700",
  emerald: "from-emerald-400 to-emerald-700",
  violet: "from-violet-400 to-purple-700",
  navy: "from-navy-500 to-navy-800",
};

export const toneDot: Record<Tone, string> = {
  flame: "bg-flame-500",
  amber: "bg-amber-400",
  sky: "bg-sky-400",
  emerald: "bg-emerald-400",
  violet: "bg-violet-400",
  navy: "bg-navy-500",
};