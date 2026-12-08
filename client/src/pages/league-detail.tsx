import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, ShieldCheck, Trophy } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { StickerLogo } from "@/components/shared/sticker-logo";
import { TournamentCard } from "@/components/shared/tournament-card";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { CtaStrip } from "@/components/ui/cta-strip";
import { EmptyState, SkeletonBlock } from "@/components/ui/states";
import { api, type League, type Tournament } from "@/lib/api";
import { toTournamentCard } from "@/lib/mappers";
import { useSeo } from "@/lib/seo";
import { tournamentImage, tournamentSticker } from "@/lib/tournament-images";

function leagueLogoFor(league: League) {
  return league.logoUrl || tournamentSticker(league.slug, league.name);
}

export function LeagueDetailPage() {
  const { slug = "" } = useParams();
  const [league, setLeague] = useState<League | null>(null);
  const [related, setRelated] = useState<League[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);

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

    Promise.all([api.league(slug), api.leagues()])
      .then(async ([nextLeague, allLeagues]) => {
        const leagueTournaments = await api.leagueTournaments(nextLeague.id).catch(() => []);
        if (!active) return;
        setLeague(nextLeague);
        setTournaments(leagueTournaments);
        setRelated(allLeagues.filter((item) => item.slug !== nextLeague.slug && item.category === nextLeague.category));
      })
      .catch(() => {
        if (!active) return;
        setLeague(null);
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
      <section className="bg-surface py-12">
        <Container className="space-y-6">
          <SkeletonBlock className="h-56" />
          <SkeletonBlock className="h-80" />
        </Container>
      </section>
    );
  }

  if (!league) {
    return (
      <section className="bg-surface py-20">
        <Container className="max-w-md">
          <EmptyState
            title="League details coming soon"
            description="Browse active BAPL divisions and tournaments for current schedules."
            action={
              <Link to="/bapl/tournaments" className={buttonStyles({ size: "sm" })}>
                Browse all leagues
              </Link>
            }
          />
        </Container>
      </section>
    );
  }

  const categoryLabel =
    league.category === "corporate"
      ? "Corporate League"
      : league.category === "open"
        ? "Open League"
        : `${(league.category as string).replace(/[_-]+/g, " ").replace(/\b\w/g, (char) => char.toUpperCase())} League`;
  const leagueLogo = leagueLogoFor(league);

  return (
    <>
      <PageHero
        eyebrow={`BAPL · ${categoryLabel}`}
        title={league.fullName}
        description={league.description ?? "BAPL league managed by ACTICOS Sports and Events."}
        titleClassName="text-[32px] leading-[1.06] sm:text-[42px] lg:text-[46px] lg:whitespace-nowrap"
        backgroundImage={tournamentImage(league.slug, league.name)}
        breadcrumb={[
          { label: "Home", to: "/" },
          { label: "BAPL", to: "/bapl" },
          { label: "Leagues", to: "/bapl/tournaments" },
          { label: league.code },
        ]}
        aside={
          leagueLogo ? (
            <StickerLogo
              src={leagueLogo}
              alt={`${league.fullName} logo`}
              removeBackground={Boolean(league.logoUrl)}
            />
          ) : undefined
        }
      >
        <div className="mt-7 flex items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.05] p-4">
          {leagueLogo ? (
            <span className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-xl border border-white/15 p-1.5">
              <img src={leagueLogo} alt={league.fullName} className="h-full w-full object-contain" />
            </span>
          ) : (
            <span className="grid h-20 w-20 place-items-center rounded-xl bg-accent font-display text-2xl font-extrabold text-ink">
              {league.code.slice(0, 2)}
            </span>
          )}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">{categoryLabel}</p>
            <p className="mt-1 font-display text-xl font-bold text-white">{league.code}</p>
            <p className="mt-1 text-sm text-white/60">{league.name}</p>
          </div>
        </div>
      </PageHero>

      <section className="bg-surface py-14 lg:py-20">
        <Container className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="space-y-6">
            <div className="rounded-2xl border border-line bg-white p-7 sm:p-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-soft">League overview</p>
              <h2 className="mt-2 font-display text-[30px] font-extrabold tracking-[-0.03em] text-ink">
                {league.fullName}
              </h2>
              <p className="mt-4 text-sm leading-7 text-ink-soft">
                {league.description ?? "BAPL league managed by ACTICOS Sports and Events."}
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-line bg-surface p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-soft">Category</p>
                  <p className="mt-1 text-sm font-bold text-ink">{categoryLabel}</p>
                </div>
                <div className="rounded-xl border border-line bg-surface p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-soft">League code</p>
                  <p className="mt-1 text-sm font-bold text-ink">{league.code}</p>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/contact" className={buttonStyles({ size: "md" })}>
                  Register interest
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/bapl/tournaments" className={buttonStyles({ variant: "outline", size: "md" })}>
                  All BAPL leagues
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-white p-7 sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-soft">League fixtures</p>
                  <h2 className="mt-2 font-display text-[26px] font-extrabold tracking-[-0.03em] text-ink">
                    {league.code} tournaments
                  </h2>
                </div>
                <span className="rounded-full bg-surface px-3 py-1 text-xs font-bold text-ink tabular-nums">
                  {tournaments.length}
                </span>
              </div>
              {tournaments.length > 0 ? (
                <div className="mt-6 space-y-4">
                  {tournaments.map((tournament, index) => (
                    <TournamentCard key={tournament.id} tournament={toTournamentCard(tournament, index)} />
                  ))}
                </div>
              ) : (
                <div className="mt-6 rounded-xl border border-dashed border-line bg-surface p-8 text-center">
                  <Trophy className="mx-auto h-8 w-8 text-ink" />
                  <p className="mt-3 font-display text-xl font-bold text-ink">Fixtures coming soon</p>
                  <p className="mt-1 text-sm text-ink-soft">
                    The next {league.code} fixtures and tournament details will be published here.
                  </p>
                </div>
              )}
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl bg-ink p-6 text-white">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-accent">League snapshot</p>
              <div className="mt-4 space-y-3 text-sm text-white/75">
                <div className="flex items-center gap-3">
                  <Trophy className="h-4 w-4 text-accent" />
                  <span>{league.code} · {categoryLabel}</span>
                </div>
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-4 w-4 text-accent" />
                  <span>Managed by ACTICOS</span>
                </div>
                <div className="flex items-center gap-3">
                  <CalendarDays className="h-4 w-4 text-accent" />
                  <span>Season 2026</span>
                </div>
              </div>
            </div>

            {related.length > 0 ? (
              <div className="rounded-2xl border border-line bg-white p-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-soft">More leagues</p>
                <div className="mt-4 space-y-2">
                  {related.map((item) => (
                    <Link
                      key={item.id}
                      to={`/bapl/leagues/${item.slug}`}
                      className="flex items-center gap-3 rounded-xl px-2.5 py-2 transition hover:bg-surface"
                    >
                      {leagueLogoFor(item) ? (
                        <span className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-lg border border-line p-0.5">
                          <img src={leagueLogoFor(item) ?? ""} alt="" className="h-full w-full object-contain" />
                        </span>
                      ) : (
                        <span className="grid h-8 w-8 place-items-center rounded-lg bg-surface text-[10px] font-bold text-ink">
                          {item.code.slice(0, 2)}
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="block text-xs font-bold text-ink">{item.code}</span>
                        <span className="block truncate text-[11px] text-ink-soft">{item.name}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="rounded-2xl bg-accent p-6 text-ink">
              <p className="font-display text-xl font-bold">Want to join {league.code}?</p>
              <p className="mt-2 text-xs leading-6 text-ink/80">
                Register your team or ask us about the upcoming schedule.
              </p>
              <Link to="/contact" className={buttonStyles({ variant: "primary", size: "sm", className: "mt-4" })}>
                Contact ACTICOS
              </Link>
            </div>
          </aside>
        </Container>
      </section>

      <CtaStrip
        eyebrow="Join the league"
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
