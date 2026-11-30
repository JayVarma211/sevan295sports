import { cn } from "@/lib/utils";

function LightTower({ className }: { className?: string }) {
  return (
    <div className={cn("absolute", className)} aria-hidden data-hero-light>
      <div className="absolute -inset-12 rounded-full bg-aqua/10 blur-2xl" />
      <div className="relative rounded-sm border border-aqua/20 bg-white/10 p-1.5 shadow-[0_0_50px_rgba(24,199,232,0.42)] backdrop-blur-sm">
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="mb-1 flex gap-1 last:mb-0">
            {[0, 1, 2].map((col) => (
              <span
                key={col}
                className="h-2 w-2 rounded-[2px] bg-white shadow-[0_0_14px_5px_rgba(24,199,232,0.65)]"
              />
            ))}
          </div>
        ))}
      </div>
      <div className="relative mx-auto h-20 w-[4px] bg-gradient-to-b from-white/35 to-transparent" />
    </div>
  );
}

function CricketBat() {
  return (
    <svg
      viewBox="0 0 260 580"
      aria-hidden
      data-hero-bat
      className="absolute bottom-[-2%] right-[18%] hidden h-full w-auto will-change-transform drop-shadow-[0_40px_60px_rgba(0,0,0,0.55)] xl:block xl:right-[16%]"
    >
      <defs>
        <linearGradient id="batWood" x1="96" y1="114" x2="164" y2="538" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f9e9c6" />
          <stop offset="0.45" stopColor="#e8c186" />
          <stop offset="1" stopColor="#b5793a" />
        </linearGradient>
        <linearGradient id="batEdge" x1="96" y1="300" x2="164" y2="300" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" stopOpacity="0.45" />
          <stop offset="0.3" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.25" />
        </linearGradient>
        <linearGradient id="gripFill" x1="119" y1="24" x2="141" y2="122" gradientUnits="userSpaceOnUse">
          <stop stopColor="#063b45" />
          <stop offset="1" stopColor="#031b2b" />
        </linearGradient>
      </defs>

      <g transform="rotate(20 130 330)">
        <rect x="119" y="24" width="22" height="100" rx="9" fill="url(#gripFill)" />
        {[40, 58, 76, 94].map((y) => (
          <rect key={y} x="119" y={y} width="22" height="4" fill="#eaf1fd" opacity="0.28" />
        ))}
        <rect x="115" y="112" width="30" height="12" rx="5" fill="#02143a" />

        <rect x="96" y="120" width="68" height="418" rx="30" fill="url(#batWood)" />
        <rect x="96" y="120" width="68" height="418" rx="30" fill="url(#batEdge)" />
        <rect x="108" y="138" width="24" height="382" rx="12" fill="#fff5dd" opacity="0.32" />
        <rect x="96" y="120" width="68" height="418" rx="30" fill="none" stroke="#8a5a20" strokeWidth="2" opacity="0.55" />

        <rect x="110" y="356" width="40" height="74" rx="7" fill="#031b2b" opacity="0.78" />
        <rect x="110" y="356" width="40" height="9" rx="4.5" fill="#7ed957" />
        <circle cx="122" cy="392" r="2.6" fill="#f9e9c6" />
        <circle cx="130" cy="392" r="2.6" fill="#f9e9c6" opacity="0.8" />
        <circle cx="138" cy="392" r="2.6" fill="#f9e9c6" opacity="0.55" />

        <ellipse cx="130" cy="546" rx="40" ry="9" fill="#5a3a1a" opacity="0.35" />
      </g>
    </svg>
  );
}

function Stumps() {
  return (
    <svg
      viewBox="0 0 120 200"
      aria-hidden
      data-hero-stumps
      className="absolute bottom-[-6px] right-[7%] hidden h-[172px] w-auto origin-bottom opacity-95 will-change-transform drop-shadow-[0_20px_30px_rgba(0,0,0,0.5)] xl:block"
    >
      <defs>
        <linearGradient id="stumpFill" x1="0" y1="30" x2="0" y2="195" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f8fbfc" />
          <stop offset="0.5" stopColor="#c9d9df" />
          <stop offset="1" stopColor="#4f8795" />
        </linearGradient>
      </defs>

      {[22, 56, 90].map((x) => (
        <g key={x}>
          <rect x={x - 5} y="34" width="10" height="160" rx="5" fill="url(#stumpFill)" />
          <rect x={x - 5} y="34" width="3.5" height="160" rx="2" fill="#ffffff" opacity="0.5" />
        </g>
      ))}
      <rect x="16" y="24" width="33" height="7" rx="3.5" fill="#eaf1fd" />
      <rect x="70" y="24" width="33" height="7" rx="3.5" fill="#eaf1fd" />
      <ellipse cx="60" cy="196" rx="52" ry="7" fill="#031b2b" opacity="0.45" />
    </svg>
  );
}

export function HeroArt() {
  return (
    <div aria-hidden data-hero-art className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(135% 120% at 50% 0%, #0b5662 0%, #063b45 34%, #031b2b 70%, #031b2b 100%)",
        }}
      />

      <div className="absolute -left-24 -top-24 h-[440px] w-[440px] rounded-full bg-brand-500/20 blur-[120px]" />
      <div className="absolute -right-24 -top-32 h-[480px] w-[480px] rounded-full bg-aqua/20 blur-[130px]" />
      <div className="absolute left-1/2 top-1/4 h-[300px] w-[720px] -translate-x-1/2 rounded-full bg-soft-blue/10 blur-[110px]" />

      <div className="absolute left-[8%] top-6 h-[520px] w-24 origin-top rotate-[16deg] bg-gradient-to-b from-white/15 to-transparent blur-2xl" />
      <div className="absolute right-[10%] top-6 h-[520px] w-24 origin-top -rotate-[16deg] bg-gradient-to-b from-white/15 to-transparent blur-2xl" />

      <div className="absolute inset-x-0 top-0 h-40">
        <LightTower className="left-[5%] top-2 scale-90" />
        <LightTower className="left-[27%] top-0 scale-75 opacity-70" />
        <LightTower className="right-[27%] top-0 scale-75 opacity-70" />
        <LightTower className="right-[5%] top-2 scale-90" />
      </div>

      <div className="absolute inset-x-0 top-[20%] h-56 opacity-50 [background-image:radial-gradient(circle_at_center,rgba(255,255,255,0.5)_0.7px,transparent_1px)] [background-size:12px_12px] [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_60%,transparent)]" />
      <div className="absolute inset-x-0 top-[44%] h-24 bg-gradient-to-b from-white/[0.05] to-transparent" />

      <div
        className="absolute -bottom-44 left-1/2 h-[440px] w-[155%] -translate-x-1/2 rounded-[50%]"
        style={{
          background:
            "radial-gradient(closest-side, rgba(42,153,39,0.32), rgba(8,127,140,0.2) 52%, rgba(3,27,43,0) 74%)",
        }}
      />

      <div className="absolute left-[49%] top-[30%] hidden h-px w-52 rotate-[-16deg] bg-gradient-to-r from-transparent via-aqua/60 to-transparent xl:block" />
      <div className="absolute left-[52%] top-[34%] hidden h-px w-36 rotate-[-12deg] bg-gradient-to-r from-transparent via-flame-500/50 to-transparent xl:block" />
      <div
        className="absolute bottom-0 left-1/2 h-[190px] w-[46%] -translate-x-1/2 opacity-30"
        style={{
          background: "linear-gradient(to top, #d7c39a 0%, rgba(215,195,154,0.15) 60%, transparent 100%)",
          clipPath: "polygon(30% 100%, 70% 100%, 56% 0%, 44% 0%)",
        }}
      />

      <div className="absolute bottom-0 right-[4%] hidden h-[68%] w-[30%] rounded-full bg-aqua/15 blur-3xl xl:block" />

      <Stumps />
      <CricketBat />
    </div>
  );
}
