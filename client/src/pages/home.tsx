import { useCallback, useEffect, useRef, useState } from "react";

import { CommunityCta } from "@/components/home/community-cta";
import { Hero } from "@/components/home/hero";
import { LatestNews } from "@/components/home/latest-news";
import { PartnersSection } from "@/components/home/partners-section";
import { PlatformFeatures } from "@/components/home/platform-features";
import { WhatWeDo } from "@/components/home/what-we-do";
import { WhatWeDeliver } from "@/components/home/what-we-deliver";
import { WhyActicos } from "@/components/home/why-acticos";
import {
  api,
  type MatchDetail,
  type MatchSummary,
  type NewsItem,
  type Player,
  type Team,
  type Tournament,
  type Venue,
} from "@/lib/api";
import { gsap, useGSAP } from "@/lib/gsap";
import { useMatchRealtime } from "@/lib/realtime";
import { useNeonMatchRealtime } from "@/lib/realtime-neon";

export function HomePage() {
  const scope = useRef<HTMLDivElement>(null);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [matches, setMatches] = useState<MatchSummary[]>([]);
  const [liveMatchDetail, setLiveMatchDetail] = useState<MatchDetail | null>(null);

  const loadMatchesAndLive = useCallback(async () => {
    try {
      const nextMatches = await api.matches();
      const liveRows = nextMatches.filter((match) => match.status === "live").slice(0, 4);
      if (liveRows.length === 0) {
        setMatches(nextMatches);
        setLiveMatchDetail(null);
        return;
      }

      const details = await Promise.all(
        liveRows.map(async (match) => {
          try {
            return [match.id, await api.match(match.id)] as const;
          } catch {
            return null;
          }
        }),
      );
      const detailMap = new Map(
        details.filter((entry): entry is readonly [string, MatchDetail] => Boolean(entry)),
      );
      setLiveMatchDetail(detailMap.get(liveRows[0].id) ?? null);
      setMatches(
        nextMatches.map((match) => {
          const detail = detailMap.get(match.id);
          const period =
            detail?.periods.find((item) => item.status === "live") ?? detail?.periods[detail.periods.length - 1];
          return period
            ? { ...match, currentRuns: period.runs, currentWickets: period.wickets, currentOvers: period.overs }
            : match;
        }),
      );
    } catch {
      // Keep existing state on transient poll error
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([api.tournaments(), api.teams(), api.players(), api.venues(), api.news(), api.matches()])
      .then(async ([nextTournaments, nextTeams, nextPlayers, nextVenues, nextNews, nextMatches]) => {
        if (!active) return;
        setTournaments(nextTournaments);
        setTeams(nextTeams);
        setPlayers(nextPlayers);
        setVenues(nextVenues);
        setNews(nextNews);

        const liveRows = nextMatches.filter((match) => match.status === "live").slice(0, 4);
        if (liveRows.length === 0) {
          setMatches(nextMatches);
          setLiveMatchDetail(null);
          return;
        }

        const details = await Promise.all(
          liveRows.map(async (match) => {
            try {
              return [match.id, await api.match(match.id)] as const;
            } catch {
              return null;
            }
          }),
        );
        if (!active) return;
        const detailMap = new Map(
          details.filter((entry): entry is readonly [string, MatchDetail] => Boolean(entry)),
        );
        setLiveMatchDetail(detailMap.get(liveRows[0].id) ?? null);
        setMatches(
          nextMatches.map((match) => {
            const detail = detailMap.get(match.id);
            const period =
              detail?.periods.find((item) => item.status === "live") ?? detail?.periods[detail.periods.length - 1];
            return period
              ? { ...match, currentRuns: period.runs, currentWickets: period.wickets, currentOvers: period.overs }
              : match;
          }),
        );
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, []);

  const primaryLiveId = liveMatchDetail?.id ?? matches.find((m) => m.status === "live")?.id ?? "";
  useMatchRealtime(primaryLiveId, () => void loadMatchesAndLive(), Boolean(primaryLiveId));
  useNeonMatchRealtime(primaryLiveId, () => void loadMatchesAndLive(), Boolean(primaryLiveId));

  useEffect(() => {
    const intervalMs = primaryLiveId ? 12000 : 30000;
    const timer = window.setInterval(() => void loadMatchesAndLive(), intervalMs);
    return () => window.clearInterval(timer);
  }, [loadMatchesAndLive, primaryLiveId]);

  const liveTournament = liveMatchDetail?.tournamentId
    ? tournaments.find((t) => t.id === liveMatchDetail.tournamentId)
    : undefined;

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
      <Hero
        stats={{
          tournaments: tournaments.length,
          players: players.length,
          teams: teams.length,
          cities: cities.size,
          liveMatches: matches.filter((match) => match.status === "live").length,
        }}
        liveMatch={liveMatchDetail}
        liveTournamentName={liveTournament?.name ?? null}
        liveOversPerMatch={liveTournament?.oversPerMatch}
        players={players}
      />
      <WhatWeDo />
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
