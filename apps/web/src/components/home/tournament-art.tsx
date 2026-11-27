import { Trophy } from "lucide-react";

import type { TournamentArtVariant } from "@/lib/home-data";
import { cn } from "@/lib/utils";

const backgrounds: Record<TournamentArtVariant, string> = {
  summer: "linear-gradient(135deg, #0c1e44 0%, #1b6bd6 52%, #08255c 100%)",
  champions: "linear-gradient(135deg, #f6b325 0%, #f2620f 52%, #a3230b 100%)",
  winter: "linear-gradient(135deg, #0b5e3b 0%, #17915a 52%, #06341f 100%)",
};

export function TournamentArt({ variant, className }: { variant: TournamentArtVariant; className?: string }) {
  return (
    <div className={cn("relative h-[118px] overflow-hidden", className)} aria-hidden>
      <div className="absolute inset-0" style={{ background: backgrounds[variant] }} />

      <div
        className="absolute inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(120% 100% at 20% 0%, rgba(255,255,255,0.28), rgba(255,255,255,0) 55%)",
        }}
      />
      <div className="absolute inset-0 opacity-25 [background-image:radial-gradient(circle_at_center,rgba(255,255,255,0.8)_0.7px,transparent_1px)] [background-size:14px_14px]" />
      <div className="absolute -left-10 -bottom-14 h-36 w-36 rounded-full border border-white/20" />
      <div className="absolute -left-4 -bottom-20 h-44 w-44 rounded-full border border-white/10" />

      {variant === "summer" ? (
        <>
          <div className="absolute inset-0 grid place-items-center">
            <div className="absolute h-24 w-24 rounded-full bg-amber-300/25 blur-2xl" />
            <Trophy
              className="relative h-[72px] w-[72px] text-amber-200 drop-shadow-[0_10px_18px_rgba(0,0,0,0.35)]"
              strokeWidth={1.5}
            />
          </div>
        </>
      ) : null}

      {variant === "champions" ? (
        <div className="absolute inset-0 grid place-items-center">
          <svg viewBox="0 0 120 110" className="h-[92px] w-[100px] opacity-90" aria-hidden>
            <g transform="rotate(-28 60 60)">
              <rect x="55" y="30" width="10" height="62" rx="5" fill="#fff" opacity="0.3" />
              <rect x="53" y="16" width="14" height="18" rx="5" fill="#fff" opacity="0.55" />
            </g>
            <g transform="rotate(28 60 60)">
              <rect x="55" y="30" width="10" height="62" rx="5" fill="#fff" opacity="0.3" />
              <rect x="53" y="16" width="14" height="18" rx="5" fill="#fff" opacity="0.55" />
            </g>
            <circle cx="60" cy="17" r="8" fill="#fff" opacity="0.5" />
            <path d="M53 12c4 2 9 5 13 8" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      ) : null}

      {variant === "winter" ? (
        <div className="absolute inset-0 grid place-items-center">
          <div className="absolute h-24 w-24 rounded-full bg-amber-300/25 blur-2xl" />
          <div
            className="relative h-16 w-16 rounded-full shadow-[0_14px_30px_rgba(0,0,0,0.45)]"
            style={{ background: "radial-gradient(circle at 32% 28%, #ffb070, #dc2626 55%, #7f1013)" }}
          >
            <span className="absolute inset-y-2 left-1/2 w-px -translate-x-1/2 rotate-[20deg] bg-white/80" />
            <span className="absolute inset-y-2 left-1/2 w-px -translate-x-1/2 -rotate-[20deg] bg-white/80" />
          </div>
        </div>
      ) : null}

      <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/30 to-transparent" />
    </div>
  );
}
