import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CalendarDays, Check, Share2, X } from "lucide-react";

import type { NewsItem } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { editorialCricketImage } from "@/lib/tournament-images";

async function shareStory(item: NewsItem, onCopied: () => void) {
  const url = `${window.location.origin}/news/${item.slug}`;
  try {
    if (navigator.share) {
      await navigator.share({ title: item.title, text: item.excerpt ?? item.title, url });
      return;
    }
  } catch {
    // Fallback to clipboard if user cancels or share fails
  }
  try {
    await navigator.clipboard.writeText(url);
    onCopied();
  } catch {
    // Ignore clipboard failure
  }
}

export function NewsStoryModal({
  item,
  cover,
  onClose,
}: {
  item: NewsItem | null;
  cover?: string;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!item) return;
    setCopied(false);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [item, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {item ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/75 p-4 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-line bg-white text-ink shadow-2xl"
          >
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-6 py-4">
              <p className="text-xs font-semibold text-ink-soft">
                <span className="text-ink">{item.category}</span> · {formatDate(item.publishedAt)}
              </p>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close story"
                className="grid h-8 w-8 place-items-center rounded-full text-ink-soft transition hover:bg-surface hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="overflow-hidden rounded-xl bg-surface">
                <img
                  src={cover || item.imageUrl || editorialCricketImage(0)}
                  alt={item.title}
                  className="max-h-72 w-full object-cover"
                />
              </div>

              <h2 className="mt-6 font-display text-2xl font-bold leading-tight text-ink sm:text-3xl">
                {item.title}
              </h2>

              <div className="mt-4 space-y-3 whitespace-pre-line text-sm leading-relaxed text-ink-soft sm:text-[15px]">
                {item.body || item.excerpt || "No additional details provided."}
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-line bg-surface px-6 py-4">
              <button
                type="button"
                onClick={() =>
                  shareStory(item, () => {
                    setCopied(true);
                    window.setTimeout(() => setCopied(false), 2000);
                  })
                }
                className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-xs font-semibold text-ink transition hover:border-ink"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-ink" /> : <Share2 className="h-3.5 w-3.5" />}
                {copied ? "Link Copied" : "Share Story"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-ink px-5 py-2 text-xs font-bold text-white transition hover:bg-accent hover:text-ink"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}

export function NewsStoryCard({
  item,
  index = 0,
  onReadMore,
}: {
  item: NewsItem;
  index?: number;
  onReadMore: (item: NewsItem, cover: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const cover = item.imageUrl || editorialCricketImage(index);
  const fullText = (item.excerpt || item.body || "").trim();
  const isLong = fullText.length > 130 || Boolean(item.body && item.body !== item.excerpt);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition-all duration-300 ease-out hover:-translate-y-1 hover:border-ink/35 hover:shadow-[0_18px_40px_-24px_rgba(10,10,10,0.2)]">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink">
        <img
          src={cover}
          alt={item.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent"
        />
        <span className="absolute left-4 top-4 rounded-full bg-ink/85 px-3 py-1 text-xs font-semibold text-accent backdrop-blur-sm">
          {item.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-soft">
          <CalendarDays className="h-3.5 w-3.5" />
          {formatDate(item.publishedAt)}
        </p>

        <h3 className="mt-2 font-display text-xl font-bold leading-snug tracking-[-0.02em] text-ink">
          {item.title}
        </h3>

        {fullText ? (
          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-ink-soft">{fullText}</p>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-4 border-t border-line pt-4">
          <button
            type="button"
            onClick={() => onReadMore(item, cover)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-ink transition hover:underline"
          >
            {isLong ? "Read more" : "Open story"}
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>

          <button
            type="button"
            onClick={() =>
              shareStory(item, () => {
                setCopied(true);
                window.setTimeout(() => setCopied(false), 2000);
              })
            }
            className="inline-flex items-center gap-1 text-xs font-medium text-ink-soft transition hover:text-ink"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-ink" /> : <Share2 className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Share"}
          </button>
        </div>
      </div>
    </article>
  );
}
