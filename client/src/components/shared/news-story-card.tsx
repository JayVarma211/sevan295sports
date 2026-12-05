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
          className="fixed inset-0 z-[100] flex items-center justify-center bg-navy-950/80 p-4 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-navy-800 bg-navy-950 text-white shadow-2xl"
          >
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="rounded-full border border-flame-400/35 bg-flame-400/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-flame-300">
                  {item.category}
                </span>
                <span className="text-xs font-medium text-slate-300">
                  {formatDate(item.publishedAt)}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close story"
                className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/5 text-slate-300 transition hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              <div className="overflow-hidden rounded-xl bg-navy-900">
                <img
                  src={cover || item.imageUrl || editorialCricketImage(0)}
                  alt={item.title}
                  className="max-h-72 w-full object-cover"
                />
              </div>

              <h2 className="mt-5 font-display text-2xl font-bold leading-tight text-white sm:text-3xl">
                {item.title}
              </h2>

              <div className="mt-4 space-y-3 whitespace-pre-line text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                {item.body || item.excerpt || "No additional details provided."}
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-white/10 bg-navy-950 px-5 py-4">
              <button
                type="button"
                onClick={() =>
                  shareStory(item, () => {
                    setCopied(true);
                    window.setTimeout(() => setCopied(false), 2000);
                  })
                }
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-flame-400" /> : <Share2 className="h-3.5 w-3.5" />}
                {copied ? "Link Copied" : "Share Story"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-flame-400 px-5 py-2 text-xs font-bold text-navy-950 transition hover:bg-flame-300"
              >
                Close Window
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

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-navy-800 bg-navy-950 p-4 text-white shadow-[var(--shadow-card)] transition hover:border-navy-700">
      <div className="h-48 w-full overflow-hidden rounded-xl bg-navy-900">
        <img
          src={cover}
          alt={item.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 text-xs">
        <span className="rounded-full border border-flame-400/35 bg-flame-400/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-flame-300">
          {item.category}
        </span>
        <span className="inline-flex items-center gap-1.5 text-slate-300">
          <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
          {formatDate(item.publishedAt)}
        </span>
      </div>

      <h3 className="mt-3.5 line-clamp-2 font-display text-lg font-bold leading-snug text-white">
        {item.title}
      </h3>

      {item.excerpt || item.body ? (
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-300">
          {item.excerpt || item.body}
        </p>
      ) : null}

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-dashed border-white/15 pt-3.5">
        <button
          type="button"
          onClick={() => onReadMore(item, cover)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-flame-400 transition hover:text-flame-300"
        >
          Read Full Story
          <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
        </button>

        <button
          type="button"
          onClick={() =>
            shareStory(item, () => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 2000);
            })
          }
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 transition hover:text-white"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-flame-400" /> : <Share2 className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Share"}
        </button>
      </div>
    </article>
  );
}
