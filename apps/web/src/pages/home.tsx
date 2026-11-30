import { useEffect, useRef, useState } from "react";

import { CommunityBanner } from "@/components/home/community-banner";
import { FeatureStrip } from "@/components/home/feature-strip";
import { Hero } from "@/components/home/hero";
import { LiveMatchPanel } from "@/components/home/live-match-panel";
import { UpcomingTournaments } from "@/components/home/upcoming-tournaments";
import { Container } from "@/components/ui/container";
import { api, type MatchSummary, type Player, type Team, type Tournament, type Venue } from "@/lib/api";
import { gsap, useGSAP } from "@/lib/gsap";
import { useMatchRealtime } from "@/lib/realtime";

export function HomePage() {
  const scope = useRef<HTMLDivElement>(null);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [liveMatches, setLiveMatches] = useState<MatchSummary[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    if (refreshKey === 0) setLoading(true);

    Promise.all([api.tournaments(), api.matches({ status: "live" }), api.teams(), api.players(), api.venues()])
      .then(([nextTournaments, nextLiveMatches, nextTeams, nextPlayers, nextVenues]) => {
        if (!active) return;
        setTournaments(nextTournaments);
        setLiveMatches(nextLiveMatches);
        setTeams(nextTeams);
        setPlayers(nextPlayers);
        setVenues(nextVenues);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  useEffect(() => {
    const timer = window.setInterval(() => setRefreshKey((key) => key + 1), 10000);
    return () => window.clearInterval(timer);
  }, []);

  const cities = new Set(
    [...teams.map((team) => team.city), ...venues.map((venue) => venue.city), ...tournaments.map((tournament) => tournament.venueCity)]
      .filter((city): city is string => Boolean(city && city.trim()))
      .map((city) => city.trim().toLowerCase()),
  );

  useMatchRealtime(liveMatches[0]?.id ?? null, () => setRefreshKey((key) => key + 1));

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

  return (
    <div ref={scope}>
      <Hero />
      <FeatureStrip />

      <section className="relative overflow-hidden bg-mist pb-2 pt-9 lg:pt-11">
        <Container className="grid gap-7 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-7">
            <UpcomingTournaments tournaments={tournaments} loading={loading} />
          </div>
          <div className="lg:col-span-5">
            <LiveMatchPanel match={liveMatches[0] ?? null} />
          </div>
        </Container>
      </section>

      <CommunityBanner
        counts={{
          tournaments: tournaments.length,
          players: players.length,
          teams: teams.length,
          cities: cities.size,
        }}
      />
    </div>
  );
}
