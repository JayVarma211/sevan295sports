import { useEffect, useMemo, useState } from "react";
import {
  Briefcase,
  CalendarDays,
  ChevronDown,
  Flag,
  Globe2,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  Trophy,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";

import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";
import { buttonStyles } from "@/components/ui/button";
import { api, type League, type Tournament } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { tournamentImage } from "@/lib/tournament-images";
import { initials, roleLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

type NavItem = { label: string; to: string; logo?: string; description?: string };

type NavTone = "flame" | "amber" | "sky" | "emerald";

type NavChild = {
  label: string;
  to: string;
  icon: LucideIcon;
  tone: NavTone;
  children?: NavItem[];
};

type NavGroup = {
  label: string;
  to: string;
  items: NavChild[];
};

const leagueCategoryMeta: Record<string, { label: string; icon: LucideIcon; tone: NavTone }> = {
  corporate: { label: "Corporate Leagues", icon: Briefcase, tone: "amber" },
  open: { label: "Open Leagues", icon: Trophy, tone: "emerald" },
};

function leagueCategoryPresentation(category: string) {
  const known = leagueCategoryMeta[category];
  if (known) return known;
  const label = category
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
  return {
    label: label.endsWith("Leagues") ? label : `${label} Leagues`,
    icon: Trophy,
    tone: "emerald" as NavTone,
  };
}

const baseNavGroups: NavGroup[] = [
  {
    label: "About Us",
    to: "/about",
    items: [
      { label: "Sport & Events", to: "/about/sport-events", icon: CalendarDays, tone: "flame" },
      { label: "Leadership Team", to: "/about/leadership", icon: Users, tone: "sky" },
      { label: "Bharat Army Cricket Club", to: "/about/bharat-army", icon: ShieldCheck, tone: "amber" },
      { label: "Careers", to: "/about/careers", icon: Briefcase, tone: "emerald" },
    ],
  },
  {
    label: "Our Services",
    to: "/services",
    items: [
      { label: "Corporate Sports Events", to: "/services/corporate-sports-events", icon: Briefcase, tone: "flame" },
      { label: "Community Sports Events", to: "/services/community-sports-events", icon: Users, tone: "amber" },
      { label: "International Cricket Tour", to: "/services/international-cricket-tour", icon: Globe2, tone: "sky" },
      { label: "Domestic Cricket Tour", to: "/services/domestic-cricket-tour", icon: Flag, tone: "emerald" },
    ],
  },
];

const tailLinks: NavItem[] = [
  { label: "News & Events", to: "/news" },
  { label: "Contact Us", to: "/contact" },
];

const toneClasses: Record<NavTone, string> = {
  flame: "bg-flame-500/15 text-flame-300 ring-flame-500/25",
  amber: "bg-aqua/15 text-aqua ring-aqua/25",
  sky: "bg-soft-blue/15 text-soft-blue ring-soft-blue/25",
  emerald: "bg-brand-500/15 text-brand-300 ring-brand-500/25",
};

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "relative rounded-full px-4 py-2 text-[14px] font-medium tracking-[-0.01em] transition-[background-color,color] duration-200",
    isActive
      ? "bg-white/10 text-white ring-1 ring-white/15"
      : "text-white/75 hover:bg-white/[0.07] hover:text-white",
  );

const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "flex w-full items-center rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors",
    isActive ? "bg-brand-600 text-white" : "text-white/75 hover:bg-white/10 hover:text-white",
  );

function DesktopNavGroup({ group }: { group: NavGroup }) {
  const [expandedChild, setExpandedChild] = useState<string | null>(null);

  return (
    <div className="group relative">
      <NavLink
        to={group.to}
        className={(props) => cn(navLinkClass(props), "inline-flex items-center gap-1")}
      >
        {group.label}
        <ChevronDown className="h-3.5 w-3.5 transition duration-200 group-hover:rotate-180" />
      </NavLink>

      <div className="invisible absolute left-1/2 top-full z-50 w-[330px] -translate-x-1/2 pt-3 opacity-0 transition duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        <div className="rounded-2xl border border-aqua/15 bg-ink/95 p-2 shadow-2xl shadow-black/60 backdrop-blur-xl">
          {group.items.map((item) => {
            const Icon = item.icon;
            const hasChildren = Boolean(item.children?.length);
            const isExpanded = expandedChild === item.label;

            if (!hasChildren) {
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
                >
                  <span
                    className={cn(
                      "grid h-8 w-8 shrink-0 place-items-center rounded-lg ring-1",
                      toneClasses[item.tone],
                    )}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.9} />
                  </span>
                  {item.label}
                </Link>
              );
            }

            return (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() => setExpandedChild(item.label)}
                onMouseLeave={() => setExpandedChild((current) => (current === item.label ? null : current))}
              >
                <Link
                  to={item.to}
                  aria-expanded={isExpanded}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] font-medium transition",
                    isExpanded ? "bg-white/10 text-white" : "text-white/80 hover:bg-white/10 hover:text-white",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-8 w-8 shrink-0 place-items-center rounded-lg ring-1",
                      toneClasses[item.tone],
                    )}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.9} />
                  </span>
                  <span className="min-w-0 flex-1">{item.label}</span>
                  <ChevronDown className={cn("h-4 w-4 shrink-0 -rotate-90 text-white/45 transition", isExpanded && "text-white")} />
                </Link>

                {isExpanded ? (
                  <div className="absolute left-full top-0 z-50 pl-2">
                    <div className="w-72 rounded-2xl border border-white/10 bg-[#07183a]/95 p-2 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl">
                      <div className="space-y-0.5">
                        {item.children?.map((child) => (
                          <Link
                            key={child.label}
                            to={child.to}
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] text-white/75 transition hover:bg-white/10 hover:text-white"
                          >
                            {child.logo ? (
                              <img
                                src={child.logo}
                                alt=""
                                loading="lazy"
                                className="h-7 w-7 shrink-0 rounded-md bg-black/30 object-cover"
                              />
                            ) : (
                              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-flame-400" />
                            )}
                            <span className="min-w-0">
                              <span className="block text-[13px] font-semibold text-white">{child.label}</span>
                              {child.description ? (
                                <span className="block truncate text-[11px] text-white/50">{child.description}</span>
                              ) : null}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function MobileNavGroup({
  group,
  open,
  onToggle,
}: {
  group: NavGroup;
  open: boolean;
  onToggle: () => void;
}) {
  const [expandedChild, setExpandedChild] = useState<string | null>(null);

  return (
    <div>
      <div className="flex items-center gap-1">
        <NavLink to={group.to} className={(props) => cn(mobileLinkClass(props), "flex-1")}>
          {group.label}
        </NavLink>
        <button
          type="button"
          aria-label={open ? `Hide ${group.label} links` : `Show ${group.label} links`}
          aria-expanded={open}
          onClick={onToggle}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white/60 transition hover:bg-white/10 hover:text-white"
        >
          <ChevronDown className={cn("h-4 w-4 transition duration-200", open && "rotate-180")} />
        </button>
      </div>

      {open ? (
        <div className="mb-1 ml-3 mt-1 flex flex-col gap-0.5 border-l border-white/10 pl-3">
          {group.items.map((item) => {
            const Icon = item.icon;
            const hasChildren = Boolean(item.children?.length);
            const isExpanded = expandedChild === item.label;

            if (!hasChildren) {
              return (
                <NavLink
                  key={item.label}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-2.5 rounded-xl px-3 py-2 text-[15px] transition",
                      isActive ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/10 hover:text-white",
                    )
                  }
                >
                  <span
                    className={cn(
                      "grid h-7 w-7 shrink-0 place-items-center rounded-md ring-1",
                      toneClasses[item.tone],
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.9} />
                  </span>
                  {item.label}
                </NavLink>
              );
            }

            return (
              <div key={item.label}>
                <div className="flex items-center gap-1">
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      cn(
                        "flex flex-1 items-center gap-2.5 rounded-xl px-3 py-2 text-[15px] transition",
                        isActive ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/10 hover:text-white",
                      )
                    }
                  >
                    <span
                      className={cn(
                        "grid h-7 w-7 shrink-0 place-items-center rounded-md ring-1",
                        toneClasses[item.tone],
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" strokeWidth={1.9} />
                    </span>
                    {item.label}
                  </NavLink>
                  <button
                    type="button"
                    aria-label={isExpanded ? `Hide ${item.label}` : `Show ${item.label}`}
                    aria-expanded={isExpanded}
                    onClick={() =>
                      setExpandedChild((current) => (current === item.label ? null : item.label))
                    }
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-white/45 transition hover:bg-white/10 hover:text-white"
                  >
                    <ChevronDown className={cn("h-4 w-4 transition", isExpanded && "rotate-180")} />
                  </button>
                </div>

                {isExpanded ? (
                  <div className="mb-1 ml-7 mt-1 space-y-0.5 border-l border-white/10 pl-3">
                    {item.children?.map((child) => (
                      <NavLink
                        key={child.label}
                        to={child.to}
                        className={({ isActive }) =>
                          cn(
                            "flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12px] transition",
                            isActive ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/10 hover:text-white",
                          )
                        }
                      >
                        {child.logo ? (
                          <img
                            src={child.logo}
                            alt=""
                            loading="lazy"
                            className="h-6 w-6 shrink-0 rounded-md bg-black/30 object-cover"
                          />
                        ) : (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-white/30" />
                        )}
                        <span className="min-w-0">
                          <span className="block text-[12px] font-semibold text-white/80">{child.label}</span>
                          {child.description ? (
                            <span className="block truncate text-[11px] text-white/45">{child.description}</span>
                          ) : null}
                        </span>
                      </NavLink>
                    ))}
                    <NavLink
                      to={item.to}
                      className="block rounded-lg px-3 py-2 text-[12px] font-semibold text-brand-300 transition hover:bg-white/10 hover:text-brand-200"
                    >
                      View all →
                    </NavLink>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function UserMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;
  const role = user.roles[0] ?? "fan";

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="group relative">
      <button
        type="button"
        aria-haspopup="true"
        className="flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/5 pl-1.5 pr-3 text-sm font-medium text-white transition hover:bg-white/10"
      >
        {user.avatarUrl ? (
          <img src={user.avatarUrl} alt={user.name} className="h-7 w-7 rounded-full object-cover" />
        ) : (
          <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-aqua text-[11px] font-bold text-white">
            {initials(user.name)}
          </span>
        )}
        <span className="hidden max-w-[90px] truncate 2xl:block">{user.name.split(" ")[0]}</span>
        <ChevronDown className="h-3.5 w-3.5 text-white/60 transition group-hover:rotate-180" />
      </button>

      <div className="invisible absolute right-0 top-full z-50 w-64 pt-3 opacity-0 transition duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        <div className="overflow-hidden rounded-2xl border border-aqua/15 bg-ink/95 p-2 shadow-2xl shadow-black/50 backdrop-blur-xl">
          <div className="px-3 py-2.5">
            <p className="truncate text-sm font-semibold text-white">{user.name}</p>
            <p className="truncate text-xs text-white/50">{user.email}</p>
            <p className="mt-1.5 inline-flex rounded-full bg-brand-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-flame-300">
              {roleLabel(role)}
            </p>
          </div>
          <div className="my-1 h-px bg-white/10" />
          <Link
            to="/dashboard"
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            <LayoutDashboard className="h-4 w-4" />
            My dashboard
          </Link>
          {user.roles.some((item) => ["super_admin", "tournament_admin", "scorer"].includes(item)) ? (
            <Link
              to="/admin"
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-white/80 transition hover:bg-white/10 hover:text-white"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin dashboard
            </Link>
          ) : null}
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-red-300 transition hover:bg-red-500/10 hover:text-red-200"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

export function Navbar() {
  const { user, status, isStaff, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [leagues, setLeagues] = useState<League[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const location = useLocation();

  useEffect(() => {
    let active = true;
    const loadNavData = () => {
      Promise.all([api.leagues(), api.tournaments()])
        .then(([leagueRows, tournamentRows]) => {
          if (!active) return;
          setLeagues(leagueRows);
          setTournaments(tournamentRows);
        })
        .catch(() => undefined);
    };
    loadNavData();
    window.addEventListener("acticos:data-updated", loadNavData);
    window.addEventListener("focus", loadNavData);
    return () => {
      active = false;
      window.removeEventListener("acticos:data-updated", loadNavData);
      window.removeEventListener("focus", loadNavData);
    };
  }, [location.pathname]);

  const navGroups = useMemo<NavGroup[]>(() => {
    const childrenFor = (category: string) => {
      const categoryLeagues = leagues.filter((league) => league.category === category);
      const categoryTournaments = tournaments.filter(
        (t) => (t.category ?? t.leagueCategory ?? "open") === category,
      );

      const tournamentItems = categoryTournaments.map((t) => {
        const matchedLeague = categoryLeagues.find(
          (l) =>
            l.id === t.leagueId ||
            t.name.toLowerCase().includes(l.name.toLowerCase()) ||
            t.name.toLowerCase().startsWith(l.code.toLowerCase()),
        );
        return {
          label: t.name,
          to: `/tournaments/${t.slug}`,
          logo: t.imageUrl || matchedLeague?.logoUrl || tournamentImage(t.slug, t.name),
        };
      });

      const uncoveredLeagues = categoryLeagues
        .filter(
          (l) =>
            !categoryTournaments.some(
              (t) =>
                t.leagueId === l.id ||
                t.name.toLowerCase().includes(l.name.toLowerCase()) ||
                t.name.toLowerCase().startsWith(l.code.toLowerCase()),
            ),
        )
        .map((l) => ({
          label: l.name,
          to: `/bapl/leagues/${l.slug}`,
          logo: l.logoUrl || tournamentImage(l.slug, l.name),
        }));

      return [...tournamentItems, ...uncoveredLeagues];
    };

    const categories = Array.from(
      new Set([
        "open",
        "corporate",
        ...leagues.map((league) => league.category),
        ...tournaments.map((t) => t.category ?? t.leagueCategory ?? "open"),
      ]),
    ).sort((a, b) => {
      if (a === "open") return -1;
      if (b === "open") return 1;
      return a.localeCompare(b);
    });

    const leagueItems: NavChild[] = categories.map((category) => {
      const meta = leagueCategoryPresentation(category);
      return {
        label: meta.label,
        to: `/bapl/tournaments?category=${encodeURIComponent(category)}`,
        icon: meta.icon,
        tone: meta.tone,
        children: childrenFor(category),
      };
    });

    return [
      ...baseNavGroups,
      {
        label: "Our Tournaments",
        to: "/bapl",
        items: leagueItems,
      },
    ];
  }, [leagues, tournaments]);

  useEffect(() => {
    setMobileOpen(false);
    setOpenGroup(null);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#04122e]/95 backdrop-blur-md">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-aqua/50 to-transparent" aria-hidden />
      <Container className="flex h-[76px] items-center justify-between gap-4">
        <Link to="/" aria-label="ACTICOS Sports and Events home" className="site-navbar-logo shrink-0">
          <Logo className="h-10 sm:h-12" />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-0.5 xl:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          {navGroups.map((group) => (
            <DesktopNavGroup key={group.label} group={group} />
          ))}
          {tailLinks.map((link) => (
            <NavLink key={link.label} to={link.to} className={navLinkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 xl:flex">
          <button
            type="button"
            aria-label="Search"
            title="Search coming soon"
            className="grid h-10 w-10 place-items-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <Search className="h-[18px] w-[18px]" />
          </button>

          {status === "loading" ? (
            <div className="h-10 w-28 animate-pulse rounded-full bg-white/10" />
          ) : user ? (
            <UserMenu />
          ) : (
            <>
              <Link to="/login" className={buttonStyles({ variant: "outline", size: "sm", className: "h-10 px-4" })}>
                <LogIn className="h-4 w-4" />
                Login
              </Link>
              <Link
                to="/register"
                className={buttonStyles({ size: "sm", className: "h-10 px-4" })}
              >
                <UserPlus className="h-4 w-4" />
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-full text-white transition hover:bg-white/10 xl:hidden"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </Container>

      {mobileOpen ? (
        <div className="max-h-[calc(100dvh-76px)] overflow-y-auto border-t border-white/10 bg-[#04122e] xl:hidden">
          <Container className="py-4">
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              <NavLink to="/" end className={mobileLinkClass}>
                Home
              </NavLink>
              {navGroups.map((group) => (
                <MobileNavGroup
                  key={group.label}
                  group={group}
                  open={openGroup === group.label}
                  onToggle={() => setOpenGroup((current) => (current === group.label ? null : group.label))}
                />
              ))}
              {tailLinks.map((link) => (
                <NavLink key={link.label} to={link.to} className={mobileLinkClass}>
                  {link.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-4">
              {status === "loading" ? (
                <div className="h-11 w-full animate-pulse rounded-xl bg-white/10" />
              ) : user ? (
                <>
                  <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt={user.name} className="h-10 w-10 shrink-0 rounded-full object-cover" />
                    ) : (
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-aqua text-xs font-bold text-white">
                        {initials(user.name)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">{user.name}</p>
                      <p className="truncate text-xs text-white/50">{user.email}</p>
                    </div>
                  </div>
                  <Link
                    to="/dashboard"
                    className="flex w-full items-center rounded-xl px-3 py-2.5 text-sm font-medium text-white/75 transition hover:bg-white/10 hover:text-white"
                  >
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    My dashboard
                  </Link>
                  {isStaff ? (
                    <Link
                      to="/admin"
                      className="flex w-full items-center rounded-xl px-3 py-2.5 text-sm font-medium text-white/75 transition hover:bg-white/10 hover:text-white"
                    >
                      <ShieldCheck className="mr-2 h-4 w-4" />
                      Admin dashboard
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-300 transition hover:bg-red-500/10"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className={buttonStyles({ variant: "outline", size: "md" })}>
                    <LogIn className="h-4 w-4" />
                    User Login
                  </Link>
                  <Link to="/register" className={buttonStyles({ size: "md" })}>
                    <UserPlus className="h-4 w-4" />
                    Register
                  </Link>
                  <Link
                    to="/admin/login"
                    className="pt-1 text-center text-xs font-medium text-white/50 transition hover:text-white"
                  >
                    Admin Login
                  </Link>
                </>
              )}
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
