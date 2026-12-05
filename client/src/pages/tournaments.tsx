import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Search } from "lucide-react";

import { PageHero } from "@/components/layout/page-hero";
import { TournamentCard } from "@/components/shared/tournament-card";
import { CtaStrip } from "@/components/ui/cta-strip";
import { Container } from "@/components/ui/container";
import { buttonStyles } from "@/components/ui/button";
import { api, type Tournament as ApiTournament } from "@/lib/api";
import { toTournamentCard } from "@/lib/mappers";
import { cn } from "@/lib/utils";

const filters = [
  { key: "all", label: "All" },
  { key: "upcoming", label: "Upcoming" },
  { key: "live", label: "Live" },
  { key: "completed", label: "Completed" },
] as const;

type Filter = (typeof filters)[number]["key"];

export function TournamentsPage() {
  const [items, setItems] = useState<ApiTournament[]>([]);
  const [active, setActive] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    api
      .tournaments()
      .then((data) => {
        if (alive) setItems(data);
      })
      .catch((caught) => {
        if (alive) setError(caught instanceof Error ? caught.message : "Unable to load tournaments.");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [reloadKey]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return items.filter((tournament) => {
      const matchesStatus = active === "all" || tournament.status === active;
      const matchesQuery =
        !term ||
        tournament.name.toLowerCase().includes(term) ||
        (tournament.venueCity ?? "").toLowerCase().includes(term);
      return matchesStatus && matchesQuery;
    });
  }, [active, items, query]);

  return (
    <>
      <PageHero
        eyebrow="Competition hub"
        title="Tournaments"
        description="Live data from the ACTICOS platform — every tournament, format and host city in one place."
        breadcrumb={[{ label: "Home", to: "/" }, { label: "Tournaments" }]}
      />

      <section className="bg-mist py-12 lg:py-16">
        <Container>
          <div className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => {
                const isActive = active === filter.key;
                return (
                  <button
                    key={filter.key}
                    type="button"
                    onClick={() => setActive(filter.key)}
                    className={cn(
                      "relative rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                      isActive
                        ? "text-white"
                        : "bg-white text-navy-700 ring-1 ring-slate-200/80 hover:bg-slate-50",
                    )}
                  >
                    {isActive ? (
                      <motion.span
                        layoutId="tournaments-filter-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-navy-950 shadow-sm"
                        aria-hidden
                      />
                    ) : null}
                    <span className="relative z-10 inline-flex items-center">
                      {filter.label}
                      <span className={cn("ml-2 text-[11px] tabular-nums", isActive ? "text-white/65" : "text-slate-400")}>
                        {filter.key === "all" ? items.length : items.filter((item) => item.status === filter.key).length}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search tournament or city"
                className="h-11 w-full rounded-full border border-navy-200 bg-white pl-10 pr-4 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-flame-400 focus:ring-2 focus:ring-flame-100"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center rounded-2xl bg-white p-16 text-sm text-slate-500 ring-1 ring-navy-950/5">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-flame-500" />
              Loading tournaments…
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
              <p className="font-semibold">Could not load tournaments.</p>
              <p className="mt-1">{error}</p>
              <button type="button" onClick={() => setReloadKey((key) => key + 1)} className={buttonStyles({ size: "sm", className: "mt-4" })}>
                Try again
              </button>
            </div>
          ) : visible.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((tournament, index) => (
                <motion.div
                  key={tournament.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.2), ease: [0.22, 1, 0.36, 1] }}
                >
                  <TournamentCard tournament={toTournamentCard(tournament, index)} className="h-full" />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-12 text-center">
              <p className="font-display text-2xl font-bold text-navy-900">No tournaments found</p>
              <p className="mt-2 text-sm text-slate-500">Try a different filter or search term.</p>
            </div>
          )}
        </Container>
      </section>

      <CtaStrip
        title="Want your tournament listed?"
        description="If you run a competition and want professional fixtures, scoring and a public match centre, we can help."
        primaryLabel="Talk to our team"
        primaryTo="/contact"
        secondaryLabel="BAPL tournaments"
        secondaryTo="/bapl/tournaments"
      />
    </>
  );
}
