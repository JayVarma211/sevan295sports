import { useEffect, useState } from "react";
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
import { useAuth } from "@/lib/auth";
import { initials, roleLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

type NavItem = { label: string; to: string };

type NavTone = "flame" | "amber" | "sky" | "emerald";

type NavChild = {
  label: string;
  to: string;
  icon: LucideIcon;
  tone: NavTone;
};

type NavGroup = {
  label: string;
  to: string;
  items: NavChild[];
};

const navGroups: NavGroup[] = [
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
  {
    label: "BAPL",
    to: "/bapl",
    items: [{ label: "Tournaments List", to: "/bapl/tournaments", icon: Trophy, tone: "flame" }],
  },
];

const tailLinks: NavItem[] = [
  { label: "News & Events", to: "/news" },
  { label: "Contact Us", to: "/contact" },
];

const toneClasses: Record<NavTone, string> = {
  flame: "bg-flame-500/15 text-flame-400 ring-flame-500/25",
  amber: "bg-amber-400/15 text-amber-300 ring-amber-400/25",
  sky: "bg-sky-400/15 text-sky-300 ring-sky-400/25",
  emerald: "bg-emerald-400/15 text-emerald-300 ring-emerald-400/25",
};

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "rounded-full px-3.5 py-2 text-sm font-medium transition",
    isActive
      ? "bg-navy-600 text-white shadow-sm shadow-navy-950/40"
      : "text-white/75 hover:bg-white/10 hover:text-white",
  );

const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "flex w-full items-center rounded-xl px-3 py-2.5 text-sm font-medium transition",
    isActive ? "bg-navy-600 text-white" : "text-white/75 hover:bg-white/10 hover:text-white",
  );

function DesktopNavGroup({ group }: { group: NavGroup }) {
  return (
    <div className="group relative">
      <NavLink
        to={group.to}
        className={(props) => cn(navLinkClass(props), "inline-flex items-center gap-1")}
      >
        {group.label}
        <ChevronDown className="h-3.5 w-3.5 transition duration-200 group-hover:rotate-180" />
      </NavLink>

      <div className="invisible absolute left-1/2 top-full z-50 w-[300px] -translate-x-1/2 pt-3 opacity-0 transition duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-navy-900/95 p-2 shadow-2xl shadow-black/60 backdrop-blur-xl">
          {group.items.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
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
            return (
              <NavLink
                key={item.label}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition",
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
          <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-flame-500 to-flame-700 text-[11px] font-bold text-white">
            {initials(user.name)}
          </span>
        )}
        <span className="hidden max-w-[90px] truncate 2xl:block">{user.name.split(" ")[0]}</span>
        <ChevronDown className="h-3.5 w-3.5 text-white/60 transition group-hover:rotate-180" />
      </button>

      <div className="invisible absolute right-0 top-full z-50 w-64 pt-3 opacity-0 transition duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-navy-900/95 p-2 shadow-2xl shadow-black/50 backdrop-blur-xl">
          <div className="px-3 py-2.5">
            <p className="truncate text-sm font-semibold text-white">{user.name}</p>
            <p className="truncate text-xs text-white/50">{user.email}</p>
            <p className="mt-1.5 inline-flex rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-flame-300">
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
  const location = useLocation();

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
    <header className="sticky top-0 z-50 border-b border-white/5 bg-navy-950/90 backdrop-blur-md supports-[backdrop-filter]:bg-navy-950/80">
      <Container className="flex h-[74px] items-center justify-between gap-4">
        <Link to="/" aria-label="ACTICOS Sports and Events home" className="shrink-0">
          <Logo />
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
                className={buttonStyles({ size: "sm", className: "h-10 bg-none bg-flame-500 px-4" })}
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
        <div className="max-h-[calc(100dvh-74px)] overflow-y-auto border-t border-white/10 bg-navy-950 xl:hidden">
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
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-flame-500 to-flame-700 text-xs font-bold text-white">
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
                  <Link to="/register" className={buttonStyles({ size: "md", className: "bg-none bg-flame-500" })}>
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
