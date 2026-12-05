import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function AppSplash({ onComplete }: { onComplete?: () => void }) {
  const [visible, setVisible] = useState(true);

  const finish = () => {
    setVisible(false);
    onComplete?.();
  };

  useEffect(() => {
    if (!visible) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(finish, 10000);
    return () => window.clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[120] overflow-hidden bg-black"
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
            className="h-full w-full object-cover"
          >
            <source src="/videos/hero-bg.mp4" type="video/mp4" />
          </video>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
