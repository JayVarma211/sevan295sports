import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Award, CalendarDays, Loader2, ShieldCheck, Target, Trophy } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { SectionHeading } from "@/components/home/section-heading";
import { CtaStrip } from "@/components/ui/cta-strip";
import { Container } from "@/components/ui/container";
import { buttonStyles } from "@/components/ui/button";
import { api, type PlayerStatsDetail } from "@/lib/api";
import { formatDateTime, titleCase } from "@/lib/format";
import { useSeo } from "@/lib/seo";

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function oversFromBalls(balls: number) {
  return `${Math.floor(balls / 6)}.${balls % 6}`;
}

function formatAverage(value: number) {
  return value > 0 ? value.toFixed(2) : "—";
}

export function PlayerDetailPage() {
  const { playerId = "" } = useParams();
  const [data, setData] = useState<PlayerStatsDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useSeo({
    enabled: Boolean(data?.player),
    title: data?.player ? `${data.player.playerName} — Cricket Profile` : undefined,
    description: data?.player
      ? `${data.player.playerName}${data.player.teamName ? ` (${data.player.teamName})` : ""} — cricket profile with matches, runs, average, strike rate and wickets for ACTICOS tournaments.`
      : undefined,
    path: `/players/${playerId}`,
    image: data?.player.photoUrl ?? undefined,
    type: "profile",
    jsonLd: data?.player
      ? {
          "@context": "https://schema.org",
          "@type": "Person",
          name: data.player.playerName,
          jobTitle: titleCase(data.player.role.replace("_", " ")),
          memberOf: data.player.teamName ? { "@type": "SportsTeam", name: data.player.teamName } : undefined,
          image: data.player.photoUrl ?? undefined,
          url: `https://acticossportsandevents.com/players/${data.player.playerId}`,
        }
      : null,
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .playerStats(playerId)
      .then((next) => {
        if (active) setData(next);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load player stats.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [playerId]);

  if (loading) {
    return (
      <div className="grid min-h-[60vh] place-items-center bg-mist">
        <div className="flex items-center text-sm text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-brand-500" />
          Loading player stats…
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="grid min-h-[60vh] place-items-center bg-mist p-4">
        <div className="max-w-md rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
          <p className="font-display text-2xl font-bold text-navy-950">Player not found</p>
          <p className="mt-2">{error ?? "This player may have been removed."}</p>
          <Link to="/players" className={buttonStyles({ size: "sm", className: "mt-4" })}>
            Back to players
          </Link>
        </div>
      </div>
    );
  }

  const { player, tournamentStats, recentMatches } = data;
  const summaryCards = [
    { label: "Matches", value: player.matches, icon: CalendarDays },
    { label: "Innings", value: player.innings, icon: Target },
    { label: "Runs", value: player.runs, icon: Trophy },
    { label: "Average", value: formatAverage(player.average), icon: Award },
    { label: "Strike rate", value: player.strikeRate > 0 ? player.strikeRate.toFixed(1) : "—", icon: Target },
    { label: "Wickets", value: player.wickets, icon: ShieldCheck },
    { label: "Economy", value: player.economy > 0 ? player.economy.toFixed(2) : "—", icon: Award },
    { label: "Catches", value: player.catches, icon: ShieldCheck },
  ];

  return (
    <>
      <PageHero
        eyebrow={titleCase(player.role.replace("_", " "))}
        title={player.playerName}
        description={`${player.teamName ?? "Free agent"}${player.jerseyNumber ? ` · #${player.jerseyNumber}` : ""}`}
        breadcrumb={[{ label: "Home", to: "/" }, { label: "Players", to: "/players" }, { label: player.playerName }]}
      >
        <div className="mt-7 flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur">
          {player.photoUrl ? (
            <img src={player.photoUrl} alt={player.playerName} className="h-20 w-20 rounded-2xl object-cover" />
          ) : (
            <span className="grid h-20 w-20 place-items-center rounded-2xl bg-brand-500/20 font-display text-2xl font-extrabold text-brand-300">
              {initials(player.playerName)}
            </span>
          )}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-green-sage">Player profile</p>
            <p className="mt-1 font-display text-xl font-bold text-white">{player.playerName}</p>
            <p className="mt-1 text-sm text-white/55">
              {player.teamName ?? "Free agent"}
              {player.battingStyle ? ` · ${titleCase(player.battingStyle)}` : ""}
            </p>
          </div>
        </div>
      </PageHero>

      <section className="bg-mist py-14 lg:py-18">
        <Container>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {summaryCards.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className="home-card-light rounded-2xl p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">{card.label}</p>
                    <Icon className="h-4 w-4 text-green-sage" />
                  </div>
                  <p className="mt-3 font-display text-3xl font-extrabold tracking-[-0.04em] text-navy-950">{card.value}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            <div className="home-card-light rounded-2xl p-6">
              <SectionHeading eyebrow="Batting" title="Batting record" className="mb-4" />
              <div className="grid grid-cols-3 gap-3 text-center">
                {[
                  ["Runs", player.runs],
                  ["Balls", player.ballsFaced],
                  ["4s", player.fours],
                  ["6s", player.sixes],
                  ["HS", player.highestScore],
                  ["Not outs", player.notOuts],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl bg-navy-50 px-3 py-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
                    <p className="mt-1 font-display text-xl font-bold text-navy-950">{value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="home-card-dark rounded-2xl p-6 text-white">
              <SectionHeading dark eyebrow="Bowling" title="Bowling record" className="mb-4" />
              <div className="grid grid-cols-3 gap-3 text-center">
                {[
                  ["Wickets", player.wickets],
                  ["Overs", oversFromBalls(player.ballsBowled)],
                  ["Runs", player.runsConceded],
                  ["Economy", player.economy > 0 ? player.economy.toFixed(2) : "—"],
                  ["Catches", player.catches],
                  ["Run outs", player.runOuts],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl bg-white/5 px-3 py-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-white/40">{label}</p>
                    <p className="mt-1 font-display text-xl font-bold text-white">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="home-card-light overflow-hidden rounded-2xl">
              <div className="border-b border-navy-100 p-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand-700">Tournament breakdown</p>
                <h3 className="mt-1 font-display text-xl font-bold text-navy-950">Performance by competition</h3>
              </div>
              {tournamentStats.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-navy-50/60 text-[10px] uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-5 py-3">Tournament</th>
                        <th className="px-3 py-3 text-right">M</th>
                        <th className="px-3 py-3 text-right">Runs</th>
                        <th className="px-3 py-3 text-right">Wkts</th>
                        <th className="px-5 py-3 text-right">Ct</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tournamentStats.map((row) => (
                        <tr key={row.tournamentId ?? row.tournamentName} className="border-t border-navy-50">
                          <td className="px-5 py-3 font-semibold text-navy-950">{row.tournamentName}</td>
                          <td className="px-3 py-3 text-right text-slate-600">{row.matches}</td>
                          <td className="px-3 py-3 text-right font-bold text-navy-950">{row.runs}</td>
                          <td className="px-3 py-3 text-right text-slate-600">{row.wickets}</td>
                          <td className="px-5 py-3 text-right text-slate-600">{row.catches}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="p-6 text-sm text-slate-500">Tournament stats will appear after scoring starts.</p>
              )}
            </div>

            <div className="home-card-light rounded-2xl p-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand-700">Recent matches</p>
              <h3 className="mt-1 font-display text-xl font-bold text-navy-950">Last performances</h3>
              <div className="mt-4 space-y-2">
                {recentMatches.length > 0 ? (
                  recentMatches.map((match) => (
                    <Link
                      key={match.matchId}
                      to={`/matches/${match.matchId}`}
                      className="flex items-center gap-3 rounded-xl bg-navy-50 px-3.5 py-3 transition hover:bg-navy-100"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-[10px] font-bold text-brand-700 ring-1 ring-navy-100">
                        {match.runs}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-bold text-navy-950">{match.title ?? "Match"}</span>
                        <span className="block truncate text-[10px] text-slate-500">
                          {formatDateTime(match.scheduledAt)} · {match.format}
                        </span>
                      </span>
                      <span className="text-right text-[10px] text-slate-500">
                        {match.wickets}W · {match.catches}C
                      </span>
                    </Link>
                  ))
                ) : (
                  <p className="rounded-xl bg-navy-50 p-5 text-center text-sm text-slate-500">
                    Recent matches will appear after scoring starts.
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link to="/players" className={buttonStyles({ variant: "ghost", size: "md", className: "border border-navy-200 bg-white text-navy-800 hover:bg-navy-50" })}>
              <ArrowLeft className="h-4 w-4" />
              All players
            </Link>
            <Link to="/stats" className={buttonStyles({ size: "md" })}>
              View leaderboards
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Container>
      </section>

      <CtaStrip
        title="Want your stats on this page?"
        description="Create a player profile, join a team and every match performance will build your record automatically."
        primaryLabel="Create player profile"
        primaryTo="/register"
        secondaryLabel="Browse players"
        secondaryTo="/players"
      />
    </>
  );
}
