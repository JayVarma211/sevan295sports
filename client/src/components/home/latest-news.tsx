import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { SectionHeading } from "@/components/home/section-heading";
import { NewsStoryCard, NewsStoryModal } from "@/components/shared/news-story-card";
import { Container } from "@/components/ui/container";
import type { NewsItem } from "@/lib/api";

export function LatestNews({ news }: { news: NewsItem[] }) {
  const [activeStory, setActiveStory] = useState<{ item: NewsItem; cover: string } | null>(null);
  const latest = news.slice(0, 3);
  if (latest.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-mist py-20 lg:py-24">
      <Container className="relative">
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

        <div className="grid gap-5 md:grid-cols-3">
          {latest.map((item, index) => (
            <NewsStoryCard
              key={item.id}
              item={item}
              index={index}
              onReadMore={(story, cover) => setActiveStory({ item: story, cover })}
            />
          ))}
        </div>
      </Container>

      <NewsStoryModal
        item={activeStory?.item ?? null}
        cover={activeStory?.cover}
        onClose={() => setActiveStory(null)}
      />
    </section>
  );
}
