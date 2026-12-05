import { useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, CalendarDays, Loader2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { Container } from "@/components/ui/container";
import { buttonStyles } from "@/components/ui/button";
import { api, type NewsItem } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { useSeo } from "@/lib/seo";

export function NewsDetailPage() {
  const { slug = "" } = useParams();
  const [item, setItem] = useState<NewsItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useSeo({
    enabled: Boolean(item),
    title: item?.title,
    description: item?.excerpt ?? (item ? `${item.title} — news and updates from ACTICOS Sports and Events.` : undefined),
    path: `/news/${slug}`,
    image: item?.imageUrl ?? undefined,
    type: "article",
    jsonLd: item
      ? {
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          headline: item.title,
          description: item.excerpt ?? undefined,
          image: item.imageUrl ?? undefined,
          datePublished: item.publishedAt ?? undefined,
          articleSection: item.category,
          url: `https://acticossportsandevents.com/news/${item.slug}`,
          publisher: {
            "@type": "SportsOrganization",
            name: "ACTICOS Sports and Events",
            logo: { "@type": "ImageObject", url: "https://acticossportsandevents.com/brand/acticos-sports-events.png" },
          },
        }
      : null,
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .newsBySlug(slug)
      .then((next) => {
        if (active) setItem(next);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load this story.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="grid min-h-[60vh] place-items-center bg-mist">
        <div className="flex items-center text-sm text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
          Loading story…
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="grid min-h-[60vh] place-items-center bg-mist p-4">
        <div className="max-w-md rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
          <AlertCircle className="mx-auto h-6 w-6" />
          <p className="mt-3 font-semibold">Story not found</p>
          <p className="mt-1">{error ?? "This article may have been unpublished or removed."}</p>
          <Link to="/news" className={buttonStyles({ size: "sm", className: "mt-4" })}>Back to news</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHero
        eyebrow={item.category}
        title={item.title}
        description={item.excerpt ?? ""}
        breadcrumb={[{ label: "Home", to: "/" }, { label: "News & Events", to: "/news" }, { label: "Story" }]}
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/70">
          <CalendarDays className="h-3.5 w-3.5" />
          {formatDateTime(item.publishedAt)}
        </span>
      </PageHero>

      <section className="bg-mist py-12 lg:py-16">
        <Container className="max-w-4xl">
          {item.imageUrl ? (
            <img src={item.imageUrl} alt={item.title} className="mb-7 max-h-[480px] w-full rounded-3xl object-cover ring-1 ring-navy-950/5" />
          ) : null}
          <article className="rounded-3xl bg-white p-6 text-[15px] leading-8 text-slate-700 ring-1 ring-navy-950/5 sm:p-9">
            {(item.body || item.excerpt || "").split(/\n{2,}/).filter(Boolean).map((paragraph, index) => (
              <p key={index} className={index > 0 ? "mt-5" : ""}>{paragraph}</p>
            ))}
          </article>
          <Link to="/news" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-600 transition hover:text-flame-600">
            <ArrowLeft className="h-4 w-4" />
            All news and events
          </Link>
        </Container>
      </section>
    </>
  );
}
