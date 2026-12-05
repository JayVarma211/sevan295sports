import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Loader2,
  MapPin,
  ShieldCheck,
  Trophy,
  Users,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { PageHero } from "@/components/layout/page-hero";
import { TeamCrest } from "@/components/home/team-crest";
import { JoinTournamentModal } from "@/components/shared/join-tournament-modal";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { useAuth } from "@/lib/auth";
import {
  api,
  type Player,
  type TournamentDetail,
  type TournamentRegistration,
} from "@/lib/api";
import { formatDateRange } from "@/lib/format";
import { useSeo } from "@/lib/seo";
import { tournamentImage } from "@/lib/tournament-images";

export function TournamentDetailPage() {
  const { slug = "" } = useParams();
  const { user, token } = useAuth();
  const [tournament, setTournament] = useState<TournamentDetail | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [registration, setRegistration] = useState<TournamentRegistration | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [joinModalOpen, setJoinModalOpen] = useState(false);

  useSeo({
    enabled: Boolean(tournament),
    title: tournament?.name,
    description:
      tournament?.description ??
      (tournament
        ? `${tournament.name} cricket tournament by ACTICOS Sports and Events. View fixtures, teams and registration details.`
        : undefined),
    path: `/tournaments/${slug}`,
    image: tournament?.imageUrl ?? undefined,
    type: "article",
    jsonLd: tournament
      ? {
          "@context": "https://schema.org",
          "@type": "SportsEvent",
          name: tournament.name,
          description: tournament.description ?? undefined,
          startDate: tournament.startDate,
          endDate: tournament.endDate,
          eventStatus: "https://schema.org/EventScheduled",
          sport: "Cricket",
          url: `https://acticossportsandevents.com/tournaments/${tournament.slug}`,
          image: tournament.imageUrl ?? undefined,
          location: {
            "@type": "Place",
            name: tournament.venueName ?? tournament.groundName ?? "India",
            address: tournament.venueCity ?? undefined,
          },
          organizer: {
            "@type": "SportsOrganization",
            name: "ACTICOS Sports and Events",
            url: "https://acticossportsandevents.com/",
          },
        }
      : null,
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setNotice(null);
    setRegistration(null);

    Promise.all([api.tournament(slug), api.players()])
      .then(([nextTournament, nextPlayers]) => {
        if (!active) return;
        setTournament(nextTournament);
        setPlayers(nextPlayers);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Unable to load this tournament.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    if (token) {
      api
        .myTournamentRegistration(token, slug)
        .then((nextRegistration) => {
          if (active) setRegistration(nextRegistration);
        })
        .catch(() => undefined);
    }

    return () => {
      active = false;
    };
  }, [slug, token]);

  const myPlayer = user ? players.find((player) => player.email?.toLowerCase() === user.email.toLowerCase()) : null;
  const myTeamId = myPlayer?.teamId ?? null;
  const alreadyRegistered = Boolean(myTeamId && tournament?.teams.some((team) => team.id === myTeamId));
  const pending = registration?.status === "pending";
  const rejected = registration?.status === "rejected";
  const registered = alreadyRegistered || registration?.status === "approved";
  const registrationClosed = tournament?.status === "completed" || tournament?.status === "archived";

  const handleRegister = async () => {
    if (!token || !tournament || !myTeamId) return;
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      await api.registerForTournament(token, tournament.slug, { message: message.trim() || undefined });
      const nextRegistration = await api.myTournamentRegistration(token, tournament.slug).catch(() => null);
      setRegistration(nextRegistration);
      setMessage("");
      setNotice("Registration request sent. An admin will review it shortly.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to send your registration request.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-mist text-sm text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
        Loading tournament…
      </div>
    );
  }

  if (error || !tournament) {
    return (
      <div className="bg-mist py-20">
        <Container>
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
            <AlertCircle className="mx-auto h-8 w-8" />
            <p className="mt-3 font-display text-2xl font-bold">Tournament not found</p>
            <p className="mt-1 text-sm">{error ?? "This tournament may have been removed."}</p>
            <Link to="/tournaments" className={buttonStyles({ size: "sm", className: "mt-5" })}>
              Browse tournaments
            </Link>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <>
      <PageHero
        eyebrow={tournament.tournamentType ?? "Tournament"}
        title={tournament.name}
        description={tournament.description ?? "Tournament details, registered teams and team registration."}
        backgroundImage={tournament.imageUrl || tournamentImage(tournament.slug, tournament.name)}
        breadcrumb={[
          { label: "Home", to: "/" },
          { label: "Tournaments", to: "/tournaments" },
          { label: tournament.name },
        ]}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white ring-1 ring-white/15">
            {tournament.status}
          </span>
          <span className="inline-flex items-center gap-1.5 text-sm text-white/70">
            <CalendarDays className="h-4 w-4" />
            {tournament.durationLabel ?? formatDateRange(tournament.startDate, tournament.endDate)}
          </span>
          <span className="inline-flex items-center gap-1.5 text-sm text-white/70">
            <MapPin className="h-4 w-4" />
            {tournament.venueName ?? tournament.groundName ?? "Venue TBA"}
            {tournament.venueCity ? `, ${tournament.venueCity}` : ""}
          </span>
        </div>
      </PageHero>

      <section className="bg-mist py-12 lg:py-16">
        <Container className="grid gap-6 lg:grid-cols-[1.55fr_1fr] lg:items-start">
          <div className="space-y-6">
            <div className="rounded-2xl bg-white p-6 ring-1 ring-navy-950/5">
              <h2 className="font-display text-2xl font-bold text-navy-900">Tournament overview</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {[
                  { label: "Format", value: tournament.format, icon: Trophy },
                  { label: "Ball type", value: tournament.ballType, icon: ShieldCheck },
                  { label: "Overs per match", value: String(tournament.oversPerMatch), icon: Clock3 },
                  { label: "Max teams", value: tournament.maxTeams ? String(tournament.maxTeams) : "Open", icon: Users },
                  { label: "Prize pool", value: tournament.prizePool ?? "To be announced", icon: Trophy },
                  { label: "Registration closes", value: tournament.registrationClose ?? "Open until full", icon: CalendarDays },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex items-start gap-3 rounded-xl bg-navy-50 p-4">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-flame-600 ring-1 ring-navy-100">
                        <Icon className="h-4.5 w-4.5" />
                      </span>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">{item.label}</p>
                        <p className="mt-0.5 text-sm font-semibold text-navy-900">{item.value}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl bg-white p-6 ring-1 ring-navy-950/5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-navy-900">Registered teams</h2>
                <span className="rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-600">
                  {tournament.teams.length}
                  {tournament.maxTeams ? ` / ${tournament.maxTeams}` : ""}
                </span>
              </div>
              {tournament.teams.length > 0 ? (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {tournament.teams.map((team, index) => (
                    <div key={team.id} className="flex items-center gap-3 rounded-xl bg-navy-50 p-3.5">
                      <TeamCrest name={team.name} short={team.shortName} tone={index % 2 === 0 ? "gold" : "navy"} className="h-11 w-10" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-navy-900">{team.name}</p>
                        <p className="truncate text-xs text-slate-500">{team.city}</p>
                      </div>
                      {team.id === myTeamId ? (
                        <span className="ml-auto rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold uppercase text-emerald-700">
                          Your team
                        </span>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-5 rounded-xl border border-dashed border-navy-200 p-8 text-center text-sm text-slate-500">
                  No teams registered yet. Be the first to enter.
                </div>
              )}
            </div>
          </div>

          <aside className="space-y-5">
            <div className="rounded-2xl bg-white p-6 ring-1 ring-navy-950/5">
              <h2 className="font-display text-xl font-bold text-navy-900">Team registration</h2>

              {!user ? (
                <>
                  <p className="mt-2 text-sm text-slate-600">Sign in with your player account to register your team.</p>
                  <Link to="/login" className={buttonStyles({ size: "md", className: "mt-4 w-full justify-center" })}>
                    Sign in to register
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to="/register" className="mt-2 block text-center text-sm font-semibold text-flame-600 hover:text-flame-700">
                    Create an account
                  </Link>
                </>
              ) : !myTeamId ? (
                <>
                  <p className="mt-2 text-sm text-slate-600">
                    Join this tournament as a <strong>Captain</strong> (create your team) or as a <strong>Player</strong> (select an existing team).
                  </p>
                  <button
                    type="button"
                    onClick={() => setJoinModalOpen(true)}
                    disabled={registrationClosed}
                    className={buttonStyles({ size: "md", className: "mt-4 w-full justify-center" })}
                  >
                    <Trophy className="h-4 w-4" />
                    Join Tournament
                  </button>
                </>
              ) : registered ? (
                <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                  <p className="inline-flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="h-4 w-4" />
                    Your team is registered
                  </p>
                  <p className="mt-1 text-emerald-700">You are entered in this tournament with {myPlayer?.teamName}.</p>
                </div>
              ) : pending ? (
                <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                  <p className="font-semibold">Registration pending approval</p>
                  <p className="mt-1 text-amber-700">An admin will review your request for {myPlayer?.teamName}.</p>
                </div>
              ) : rejected ? (
                <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  <p className="font-semibold">Registration was not approved</p>
                  {registration?.adminNote ? <p className="mt-1">{registration.adminNote}</p> : null}
                  <Link to="/contact" className="mt-3 inline-flex font-semibold text-red-800 underline">
                    Contact the organisers
                  </Link>
                </div>
              ) : registrationClosed ? (
                <p className="mt-2 text-sm text-slate-600">Registration is closed for this tournament.</p>
              ) : (
                <>
                  <p className="mt-2 text-sm text-slate-600">
                    Register <span className="font-semibold text-navy-900">{myPlayer?.teamName}</span> for this tournament.
                  </p>
                  <label htmlFor="registration-message" className="mt-4 block text-xs font-semibold text-navy-800">
                    Message to organisers (optional)
                  </label>
                  <textarea
                    id="registration-message"
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    rows={3}
                    maxLength={1000}
                    className="mt-1.5 w-full rounded-xl border border-navy-200 bg-white px-3.5 py-2.5 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-flame-400 focus:ring-2 focus:ring-flame-100"
                    placeholder="Any note for the tournament team"
                  />
                  <button
                    type="button"
                    onClick={handleRegister}
                    disabled={submitting}
                    className={buttonStyles({ size: "md", className: "mt-3 w-full justify-center" })}
                  >
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                    Send registration request
                  </button>
                </>
              )}

              {notice ? <p className="mt-3 text-sm font-medium text-emerald-700">{notice}</p> : null}
              {error ? <p className="mt-3 text-sm font-medium text-red-600">{error}</p> : null}
            </div>

            <Link to="/tournaments" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-600 hover:text-flame-600">
              <ArrowLeft className="h-4 w-4" />
              All tournaments
            </Link>
          </aside>
        </Container>
      </section>

      <JoinTournamentModal
        open={joinModalOpen}
        onClose={() => setJoinModalOpen(false)}
        tournament={tournament ? { id: tournament.id, slug: tournament.slug, name: tournament.name, teams: tournament.teams } : null}
        onSuccess={(result) => {
          setNotice(
            result.role === "captain"
              ? `Registered successfully! Team "${result.team.name}" is now entered in ${tournament?.name ?? "this tournament"}.`
              : `Registered successfully! You have joined "${result.team.name}".`,
          );
          Promise.all([api.tournament(slug), api.players()])
            .then(([nextTournament, nextPlayers]) => {
              setTournament(nextTournament);
              setPlayers(nextPlayers);
            })
            .catch(() => undefined);
        }}
      />
    </>
  );
}
