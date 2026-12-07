import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  type HTMLMotionProps,
} from "framer-motion";
import { useLocation } from "react-router-dom";

import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

export const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export function Reveal({
  children,
  className,
  delay = 0,
  y = 22,
  duration = 0.55,
  ...props
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
} & Omit<HTMLMotionProps<"div">, "children" | "className">) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration, delay, ease: EASE_EDITORIAL }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGroup({
  children,
  className,
  stagger = 0.06,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren: delay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.5, ease: EASE_EDITORIAL },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function Counter({
  value,
  suffix = "",
  prefix = "",
  decimals = 0,
  duration = 1.25,
  className,
}: {
  value: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(reduceMotion ? value : 0);

  useEffect(() => {
    if (reduceMotion) {
      setDisplay(value);
      return;
    }
    if (!isInView) return;

    const controls = animate(0, value, {
      duration,
      ease: EASE_EDITORIAL,
      onUpdate: (latest) => setDisplay(latest),
    });

    return () => controls.stop();
  }, [duration, isInView, reduceMotion, value]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString("en-IN");

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

export function MaskedWords({
  lines,
  highlightWord,
  className,
}: {
  lines: string[];
  highlightWord?: string;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <span className={cn("block", className)}>
      {lines.map((line, lineIdx) => {
        const words = line.split(" ");
        return (
          <span key={`${line}-${lineIdx}`} className="block">
            {words.map((word, wordIdx) => {
              const cleanWord = word.replace(/[.,!?]/g, "");
              const isHighlight =
                Boolean(highlightWord) &&
                cleanWord.toLowerCase() === highlightWord?.toLowerCase();
              const delay = (lineIdx * 4 + wordIdx) * 0.045;

              return (
                <span key={`${word}-${wordIdx}`} className="inline-block overflow-hidden align-bottom mr-[0.26em] last:mr-0">
                  {reduceMotion ? (
                    <span className="relative inline-block">
                      {word}
                      {isHighlight ? <LimeUnderline staticRender /> : null}
                    </span>
                  ) : (
                    <motion.span
                      initial={{ y: "105%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      transition={{ duration: 0.6, delay, ease: EASE_EDITORIAL }}
                      className="relative inline-block"
                    >
                      {word}
                      {isHighlight ? <LimeUnderline delay={delay + 0.35} /> : null}
                    </motion.span>
                  )}
                </span>
              );
            })}
          </span>
        );
      })}
    </span>
  );
}

export function LimeUnderline({
  delay = 0.3,
  staticRender = false,
  className,
}: {
  delay?: number;
  staticRender?: boolean;
  className?: string;
}) {
  if (staticRender) {
    return (
      <span
        aria-hidden
        className={cn(
          "absolute -bottom-1 left-0 right-0 h-[5px] rounded-full bg-accent",
          className,
        )}
      />
    );
  }

  return (
    <motion.span
      aria-hidden
      initial={{ scaleX: 0 }}
      animate={{ scaleX: 1 }}
      transition={{ duration: 0.55, delay, ease: EASE_EDITORIAL }}
      style={{ originX: 0 }}
      className={cn(
        "absolute -bottom-1 left-0 right-0 h-[5px] rounded-full bg-accent",
        className,
      )}
    />
  );
}

export function RouteProgressBar() {
  const { pathname } = useLocation();
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reduceMotion) return;
    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 380);
    return () => window.clearTimeout(timer);
  }, [pathname, reduceMotion]);

  if (reduceMotion || !visible) return null;

  return (
    <motion.div
      key={pathname}
      initial={{ scaleX: 0, opacity: 1 }}
      animate={{ scaleX: 1, opacity: 0 }}
      transition={{ duration: 0.36, ease: EASE_EDITORIAL }}
      style={{ originX: 0 }}
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[90] h-[2.5px] bg-accent"
    />
  );
}

export function useGsapStagger(
  scopeRef: React.RefObject<HTMLElement | null>,
  selector = "[data-gsap-stagger]",
) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const items = gsap.utils.toArray<HTMLElement>(selector, scopeRef.current ?? undefined);
        if (items.length === 0) return;

        gsap.fromTo(
          items,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: scopeRef.current,
              start: "top 82%",
              once: true,
            },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: scopeRef },
  );
}
