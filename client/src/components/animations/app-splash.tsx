import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const INTRO_SEEN_KEY = "acticos_intro_seen";

export function AppSplash({ onComplete }: { onComplete?: () => void }) {
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.sessionStorage.getItem(INTRO_SEEN_KEY) !== "1";
    } catch {
      return false;
    }
  });

  const finish = useCallback(() => {
    try {
      window.sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      // ignore storage errors
    }
    setVisible(false);
    onComplete?.();
  }, [onComplete]);

  useEffect(() => {
    if (reduceMotion && visible) {
      finish();
    }
  }, [finish, reduceMotion, visible]);

  useEffect(() => {
    if (!visible) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(finish, 1800);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(timer);
    };
  }, [finish, visible]);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[120] overflow-hidden bg-ink"
          role="region"
          aria-label="Intro video"
        >
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onError={finish}
            className="h-full w-full object-cover opacity-70"
          >
            <source src="/videos/hero-bg.mp4" type="video/mp4" />
          </video>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-ink/60" />
          <button
            type="button"
            onClick={finish}
            className="absolute bottom-6 right-6 rounded-full border border-white/25 bg-ink/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-md transition hover:border-accent hover:text-accent"
          >
            Skip intro
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
