import { useEffect, useState } from "react";

import { removeImageBackground } from "@/lib/image";
import { cn } from "@/lib/utils";

export function StickerLogo({
  src,
  alt,
  removeBackground = false,
  className,
}: {
  src: string;
  alt: string;
  removeBackground?: boolean;
  className?: string;
}) {
  const [displaySrc, setDisplaySrc] = useState<string | null>(removeBackground ? null : src);

  useEffect(() => {
    let active = true;
    if (!removeBackground) {
      setDisplaySrc(src);
      return;
    }

    setDisplaySrc(null);
    removeImageBackground(src)
      .then((next) => {
        if (active) setDisplaySrc(next);
      })
      .catch(() => {
        if (active) setDisplaySrc(src);
      });

    return () => {
      active = false;
    };
  }, [removeBackground, src]);

  return (
    <div className={cn("relative mx-auto flex w-fit items-center justify-center lg:mx-0", className)}>
      <div className="pointer-events-none absolute inset-6 rounded-full bg-accent/15 blur-3xl" aria-hidden />
      {displaySrc ? (
        <img
          src={displaySrc}
          alt={alt}
          draggable={false}
          className="relative h-44 w-44 select-none object-contain drop-shadow-[0_24px_40px_rgba(0,0,0,0.6)] sm:h-60 sm:w-60"
        />
      ) : (
        <div className="relative h-44 w-44 sm:h-60 sm:w-60" aria-hidden />
      )}
    </div>
  );
}
