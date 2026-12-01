import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, Loader2, ShieldCheck, Trophy } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { TournamentCard } from "@/components/shared/tournament-card";
import { CtaStrip } from "@/components/ui/cta-strip";
import { Container } from "@/components/ui/container";
import { buttonStyles } from "@/components/ui/button";
import { api, type League, type Tournament } from "@/lib/api";
import { toTournamentCard } from "@/lib/mappers";
import { useSeo } from "@/lib/seo";
import { cn } from "@/lib/utils";

export function LeagueDetailPage() {
  const { slug = "" } = useParams();
  const [league, setLeague] = useState<League | null>(null);
  const [related, setRelated] = useState<League[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useSeo({
    enabled: Boolean(league),
    title: league?.fullName,
    description:
      league?.description ??
      (league
        ? `${league.fullName} — BAPL cricket league by ACTICOS Sports and Events. View fixtures, tournaments and registration details.`
        : undefined),
    path: `/bapl/leagues/${slug}`,
    image: league?.logoUrl ?? undefined,
    jsonLd: league
      ? {
          "@context": "https://schema.org",
          "@type": "SportsOrganization",
          name: league.fullName,
          alternateName: league.code,
          description: league.description ?? undefined,
          logo: league.logoUrl ?? undefined,
          url: `https://acticossportsandevents.com/bapl/leagues/${league.slug}`,
          sport: "Cricket",
        }
      : null,
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    Promise.all([api.league(slug), api.leagues()])
      .then(async ([nextLeague, allLeagues]) => {
        const leagueTournaments = await api.leagueTournaments(nextLeague.id).catch(() => []);
        if (!active) return;
        setLeague(nextLeague);
        setTournaments(leagueTournaments);
        setRelated(allLeagues.filter((item) => item.slug !== nextLeague.slug && item.category === nextLeague.category));
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load league.");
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
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-brand-500" />
          Loading league…
        </div>
      </div>
    );
  }

  if (error || !league) {
    return (
      <div className="grid min-h-[60vh] place-items-center bg-mist p-4">
        <div className="max-w-md rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
          <p className="font-display text-2xl font-bold text-navy-950">League not found</p>
          <p className="mt-2">{error ?? "This league may have been removed."}</p>
          <Link to="/bapl/tournaments" className={buttonStyles({ size: "sm", className: "mt-4" })}>
            Browse all leagues
          </Link>
        </div>
      </div>
    );
  }

  const categoryLabel =
    league.category === "corporate"
      ? "Corporate League"
      : league.category === "open"
        ? "Open League"
        : `${(league.category as string).replace(/[_-]+/g, " ").replace(/\b\w/g, (char) => char.toUpperCase())} League`;

  return (
    <>
      <PageHero
        eyebrow={`BAPL · ${categoryLabel}`}
        title={league.fullName}
        description={league.description ?? "BAPL league managed by ACTICOS Sports and Events."}
        breadcrumb={[
          { label: "Home", to: "/" },
          { label: "BAPL", to: "/bapl" },
          { label: "Leagues", to: "/bapl/tournaments" },
          { label: league.code },
        ]}
      >
        <div className="mt-7 flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur">
          {league.logoUrl ? (
            <img
              src={league.logoUrl}
              alt={league.fullName}
              className="h-20 w-20 rounded-xl bg-black/30 object-cover ring-1 ring-white/10"
            />
          ) : (
            <span className="grid h-20 w-20 place-items-center rounded-xl bg-brand-500/15 text-2xl font-extrabold text-brand-300">
              {league.code.slice(0, 2)}
            </span>
          )}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-green-sage">{categoryLabel}</p>
            <p className="mt-1 font-display text-xl font-bold text-white">{league.code}</p>
            <p className="mt-1 text-sm text-white/55">{league.name}</p>
          </div>
        </div>
      </PageHero>

      <section className="bg-mist py-14 lg:py-18">
        <Container className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="space-y-6">
            <div data-reveal className="home-card-light rounded-2xl p-7 sm:p-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-700">League overview</p>
              <h2 className="mt-2 font-display text-[30px] font-extrabold tracking-[-0.04em] text-navy-950">
                {league.fullName}
              </h2>
              <p className="mt-4 text-sm leading-7 text-slate-500">
                {league.description ?? "BAPL league managed by ACTICOS Sports and Events."}
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-navy-50 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">Category</p>
                  <p className="mt-1 text-sm font-bold text-navy-950">{categoryLabel}</p>
                </div>
                <div className="rounded-xl bg-navy-50 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">League code</p>
                  <p className="mt-1 text-sm font-bold text-navy-950">{league.code}</p>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/contact" className={buttonStyles({ size: "md" })}>
                  Register interest
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/bapl/tournaments" className={buttonStyles({ variant: "ghost", size: "md", className: "border border-navy-200 bg-white text-navy-800 hover:bg-navy-50" })}>
                  All BAPL leagues
                </Link>
              </div>
            </div>

            <div data-reveal className="home-card-light rounded-2xl p-7 sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-700">League fixtures</p>
                  <h2 className="mt-2 font-display text-[26px] font-extrabold tracking-[-0.04em] text-navy-950">
                    {league.code} tournaments
                  </h2>
                </div>
                <span className="rounded-full bg-navy-50 px-3 py-1 text-xs font-bold text-navy-600">
                  {tournaments.length}
                </span>
              </div>
              {tournaments.length > 0 ? (
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  {tournaments.map((tournament, index) => (
                    <TournamentCard key={tournament.id} tournament={toTournamentCard(tournament, index)} />
                  ))}
                </div>
              ) : (
                <div className="mt-6 rounded-xl border border-dashed border-navy-200 bg-white/60 p-8 text-center">
                  <Trophy className="mx-auto h-8 w-8 text-green-sage" />
                  <p className="mt-3 font-display text-xl font-bold text-navy-950">Fixtures coming soon</p>
                  <p className="mt-1 text-sm text-slate-500">
                    The next {league.code} fixtures and tournament details will be published here.
                  </p>
                </div>
              )}
            </div>
          </div>

          <aside className="space-y-4">
            <div className="home-card-dark rounded-2xl p-6 text-white">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-green-sage">League snapshot</p>
              <div className="mt-4 space-y-3">
                <div className="flex items-center gap-3">
                  <Trophy className="h-4 w-4 text-green-sage" />
                  <span className="text-sm text-white/70">{league.code} · {categoryLabel}</span>
                </div>
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-4 w-4 text-green-sage" />
                  <span className="text-sm text-white/70">Managed by ACTICOS</span>
                </div>
                <div className="flex items-center gap-3">
                  <CalendarDays className="h-4 w-4 text-green-sage" />
                  <span className="text-sm text-white/70">Season 2026</span>
                </div>
              </div>
            </div>

            {related.length > 0 ? (
              <div className="home-card-light rounded-2xl p-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-700">More leagues</p>
                <div className="mt-4 space-y-2">
                  {related.map((item) => (
                    <Link
                      key={item.id}
                      to={`/bapl/leagues/${item.slug}`}
                      className="flex items-center gap-3 rounded-xl px-2.5 py-2 transition hover:bg-navy-50"
                    >
                      {item.logoUrl ? (
                        <img src={item.logoUrl} alt="" className="h-8 w-8 rounded-lg object-cover" />
                      ) : (
                        <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-500/10 text-[10px] font-bold text-brand-700">
                          {item.code.slice(0, 2)}
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="block text-xs font-bold text-navy-950">{item.code}</span>
                        <span className="block truncate text-[10px] text-slate-500">{item.name}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}

            <div className={cn("rounded-2xl bg-gradient-to-br from-ink to-forest-800 p-6 text-white")}>
              <p className="font-display text-xl font-bold">Want to join {league.code}?</p>
              <p className="mt-2 text-xs leading-6 text-white/55">
                Register your team or ask us about the next season.
              </p>
              <Link to="/contact" className={buttonStyles({ size: "sm", className: "mt-4 px-4" })}>
                Contact ACTICOS
              </Link>
            </div>
          </aside>
        </Container>
      </section>

      <CtaStrip
        title={`Ready for ${league.code}?`}
        description="Tell us your team, city and preferred format — we will help you find the right league."
        primaryLabel="Register interest"
        primaryTo="/contact"
        secondaryLabel="All BAPL leagues"
        secondaryTo="/bapl/tournaments"
      />
    </>
  );
}
