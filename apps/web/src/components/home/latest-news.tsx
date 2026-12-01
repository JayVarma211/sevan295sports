import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { SectionHeading } from "@/components/home/section-heading";
import { Container } from "@/components/ui/container";
import type { NewsItem } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export function LatestNews({ news }: { news: NewsItem[] }) {
  const latest = news.slice(0, 3);
  if (latest.length === 0) return null;

  return (
    <section className="bg-mist py-20 lg:py-24">
      <Container>
        <SectionHeading
          eyebrow="Updates"
          title="Latest News & Events"
          description="Stories, announcements and updates from the ACTICOS cricket community."
          action={
            <Link
              to="/news"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition hover:text-brand-800"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />

        <div className="grid gap-4 md:grid-cols-3">
          {latest.map((item, index) => (
            <Link
              key={item.id}
              to={`/news/${item.slug}`}
              data-reveal
              data-tilt
              className="home-card-light home-tilt group overflow-hidden rounded-2xl"
            >
              <div className="relative h-40 overflow-hidden bg-navy-950">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt=""
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]"
                  />
                ) : (
                  <div
                    className={cn(
                      "h-full w-full",
                      index === 0 && "bg-gradient-to-br from-navy-950 via-deep-teal to-teal",
                      index === 1 && "bg-gradient-to-br from-forest-800 via-brand-700 to-forest-900",
                      index === 2 && "bg-gradient-to-br from-navy-950 via-forest-700 to-deep-teal",
                    )}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/35 to-transparent" />
              </div>
              <div className="p-5">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-700">
                  {item.category} · {formatDate(item.publishedAt)}
                </p>
                <h3 className="mt-2 line-clamp-2 text-[16px] font-bold leading-6 tracking-[-0.02em] text-navy-950">
                  {item.title}
                </h3>
                {item.excerpt ? (
                  <p className="mt-2 line-clamp-2 text-xs leading-6 text-slate-500">{item.excerpt}</p>
                ) : null}
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
