export type Tone = "flame" | "amber" | "sky" | "emerald" | "violet" | "navy";

export const toneIcon: Record<Tone, string> = {
  flame: "bg-flame-500/10 text-flame-700 ring-flame-500/25",
  amber: "bg-aqua/10 text-cyan-700 ring-aqua/25",
  sky: "bg-brand-400/10 text-brand-700 ring-brand-400/25",
  emerald: "bg-cyan-100 text-cyan-700 ring-cyan-200",
  violet: "bg-brand-500/10 text-brand-700 ring-brand-400/25",
  navy: "bg-navy-50 text-navy-600 ring-navy-200",
};

export const toneGradient: Record<Tone, string> = {
  flame: "from-flame-400 to-flame-600",
  amber: "from-aqua to-brand-600",
  sky: "from-brand-400 to-brand-700",
  emerald: "from-aqua to-brand-600",
  violet: "from-brand-500 to-navy-800",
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