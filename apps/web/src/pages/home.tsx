import { useEffect, useRef, useState } from "react";

import { CommunityCta } from "@/components/home/community-cta";
import { Hero } from "@/components/home/hero";
import { LatestNews } from "@/components/home/latest-news";
import { PartnersSection } from "@/components/home/partners-section";
import { PlatformFeatures } from "@/components/home/platform-features";
import { UpcomingTournaments } from "@/components/home/upcoming-tournaments";
import { WhatWeDeliver } from "@/components/home/what-we-deliver";
import { WhyActicos } from "@/components/home/why-acticos";
import { api, type NewsItem, type Player, type Team, type Tournament, type Venue } from "@/lib/api";
import { gsap, useGSAP } from "@/lib/gsap";

export function HomePage() {
  const scope = useRef<HTMLDivElement>(null);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([api.tournaments(), api.teams(), api.players(), api.venues(), api.news()])
      .then(([nextTournaments, nextTeams, nextPlayers, nextVenues, nextNews]) => {
        if (!active) return;
        setTournaments(nextTournaments);
        setTeams(nextTeams);
        setPlayers(nextPlayers);
        setVenues(nextVenues);
        setNews(nextNews);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const cities = new Set(
    [...teams.map((team) => team.city), ...venues.map((venue) => venue.city), ...tournaments.map((tournament) => tournament.venueCity)]
      .filter((city): city is string => Boolean(city && city.trim()))
      .map((city) => city.trim().toLowerCase()),
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const elements = gsap.utils.toArray<HTMLElement>("[data-reveal]");
        elements.forEach((element) => {
          gsap.from(element, {
            y: 28,
            autoAlpha: 0,
            duration: 0.7,
            ease: "power3.out",
            scrollTrigger: {
              trigger: element,
              start: "top 88%",
              once: true,
            },
          });
        });
      });
      return () => mm.revert();
    },
    { scope },
  );

  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const reset = (card: HTMLElement) => {
      card.style.removeProperty("--rx");
      card.style.removeProperty("--ry");
      card.style.removeProperty("--mx");
      card.style.removeProperty("--my");
    };

    const handleMove = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      const card = target?.closest<HTMLElement>("[data-tilt]");
      if (!card || !root.contains(card)) return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.setProperty("--rx", `${(-y * 5).toFixed(2)}deg`);
      card.style.setProperty("--ry", `${(x * 6).toFixed(2)}deg`);
      card.style.setProperty("--mx", `${((x + 0.5) * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${((y + 0.5) * 100).toFixed(1)}%`);
    };

    const handleOut = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      const card = target?.closest<HTMLElement>("[data-tilt]");
      if (!card) return;
      const related = event.relatedTarget as Node | null;
      if (related && card.contains(related)) return;
      reset(card);
    };

    root.addEventListener("pointermove", handleMove);
    root.addEventListener("pointerout", handleOut);
    return () => {
      root.removeEventListener("pointermove", handleMove);
      root.removeEventListener("pointerout", handleOut);
    };
  }, []);

  return (
    <div ref={scope}>
      <Hero />
      <UpcomingTournaments tournaments={tournaments} loading={loading} />
      <PlatformFeatures />
      <WhatWeDeliver />
      <WhyActicos
        counts={{
          tournaments: tournaments.length,
          players: players.length,
          teams: teams.length,
          cities: cities.size,
        }}
      />
      <LatestNews news={news} />
      <PartnersSection />
      <CommunityCta />
    </div>
  );
}
