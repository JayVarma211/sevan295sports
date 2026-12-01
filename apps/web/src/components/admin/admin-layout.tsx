import { useEffect, useState } from "react";
import {
  CalendarDays,
  ClipboardCheck,
  ExternalLink,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Maximize,
  Menu,
  MessageSquare,
  Minimize,
  Newspaper,
  ScrollText,
  ShieldCheck,
  Target,
  Trophy,
  UserCog,
  UserRound,
  Users,
  Wallet,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

import { Logo } from "@/components/brand/logo";
import { useAuth } from "@/lib/auth";
import { initials, roleLabel } from "@/lib/format";
import { useSeo } from "@/lib/seo";
import { cn } from "@/lib/utils";

type AdminNavItem = {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
  roles?: string[];
};

type AdminNavGroup = {
  label: string;
  items: AdminNavItem[];
};

const navGroups: AdminNavGroup[] = [
  {
    label: "Management",
    items: [
      { label: "Dashboard", to: "/admin", icon: LayoutDashboard, end: true },
      { label: "Tournaments", to: "/admin/tournaments", icon: Trophy, roles: ["super_admin", "tournament_admin"] },
      { label: "Players", to: "/admin/players", icon: UserRound, roles: ["super_admin", "tournament_admin"] },
      { label: "Teams", to: "/admin/teams", icon: Users, roles: ["super_admin", "tournament_admin"] },
      { label: "Matches & Schedule", to: "/admin/matches", icon: CalendarDays, roles: ["super_admin", "tournament_admin"] },
      { label: "Scoring", to: "/admin/scoring", icon: Target, roles: ["super_admin", "tournament_admin", "scorer"] },
      { label: "Scorer Access", to: "/admin/scorers", icon: UserCog, roles: ["super_admin"] },
      { label: "Registrations", to: "/admin/registrations", icon: ClipboardCheck, roles: ["super_admin", "tournament_admin"] },
      { label: "Tournament Fees", to: "/admin/fees", icon: Wallet, roles: ["super_admin", "tournament_admin"] },
      { label: "Images", to: "/admin/images", icon: ImageIcon, roles: ["super_admin", "tournament_admin"] },
    ],
  },
  {
    label: "Content",
    items: [
      { label: "News & Events", to: "/admin/news", icon: Newspaper, roles: ["super_admin", "tournament_admin"] },
      { label: "Contact Inquiries", to: "/admin/inquiries", icon: MessageSquare, roles: ["super_admin", "tournament_admin"] },
    ],
  },
  {
    label: "System",
    items: [
      { label: "Users & Roles", to: "/admin/users", icon: ShieldCheck, roles: ["super_admin"] },
      { label: "Audit Logs", to: "/admin/audit", icon: ScrollText, roles: ["super_admin"] },
    ],
  },
];

function Avatar({ name, src, className }: { name: string; src?: string | null; className?: string }) {
  if (src) {
    return <img src={src} alt={name} className={cn("rounded-full object-cover", className)} />;
  }
  return (
    <span className={cn("grid place-items-center rounded-full bg-gradient-to-br from-flame-500 to-flame-700 font-bold text-white", className)}>
      {initials(name)}
    </span>
  );
}

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  useSeo({
    title: "Admin Panel",
    description: "ACTICOS Sports and Events administration.",
    path: location.pathname,
    noIndex: true,
  });

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      // Browsers may block fullscreen outside a user gesture.
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const canSee = (item: AdminNavItem) =>
    !item.roles || Boolean(user && item.roles.some((role) => user.roles.includes(role)));

  return (
    <div className="min-h-dvh bg-navy-950 text-white">
      {sidebarOpen ? (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-navy-950/75 backdrop-blur-sm lg:hidden"
        />
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col border-r border-white/5 bg-navy-950 transition-transform duration-200 lg:z-40 lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between gap-3 border-b border-white/5 px-4">
          <Link to="/admin" aria-label="ACTICOS admin dashboard" className="min-w-0">
            <Logo />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
            className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-3 pt-3">
          <div className="rounded-xl border border-flame-500/25 bg-gradient-to-br from-flame-500/10 via-navy-900 to-navy-950 p-3">
            <div className="flex items-center gap-3">
              <Avatar name={user?.name ?? "Admin"} src={user?.avatarUrl} className="h-10 w-10 shrink-0 text-xs ring-2 ring-flame-500/30" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{user?.name ?? "Admin"}</p>
                <p className="truncate text-[10px] font-bold uppercase tracking-[0.14em] text-flame-300">
                  {user?.roles.map(roleLabel).join(", ") || "Administrator"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <nav aria-label="Admin" className="mt-3 flex-1 overflow-y-auto px-2 pb-4">
          {navGroups.map((group) => {
            const items = group.items.filter(canSee);
            if (items.length === 0) return null;
            return (
              <div key={group.label} className="mt-3 first:mt-0">
                <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                  {group.label}
                </p>
                <div className="space-y-0.5">
                  {items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        className={({ isActive }) =>
                          cn(
                            "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                            isActive
                              ? "bg-gradient-to-r from-flame-500/15 to-transparent text-white"
                              : "text-slate-400 hover:bg-white/5 hover:text-white",
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            {isActive ? (
                              <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r bg-flame-500" />
                            ) : null}
                            <Icon className={cn("h-4 w-4 shrink-0", isActive ? "text-flame-400" : "text-slate-500 group-hover:text-slate-300")} />
                            <span className="truncate">{item.label}</span>
                          </>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-white/5 p-3">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
          >
            <ExternalLink className="h-4 w-4" />
            View public site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-red-300 transition hover:bg-red-500/10 hover:text-red-200"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-white/5 bg-navy-950/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="grid h-10 w-10 place-items-center rounded-lg text-slate-300 transition hover:bg-white/10 hover:text-white lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 items-baseline gap-2">
              <span className="font-display text-lg font-extrabold uppercase tracking-[0.14em] text-white">ACTICOS</span>
              <span className="hidden text-xs font-medium text-slate-500 sm:inline">Admin Console</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              {fullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
            </button>
            <div className="flex items-center gap-2.5 rounded-full border border-white/5 bg-white/[0.03] py-1 pl-1 pr-3">
              <Avatar name={user?.name ?? "Admin"} src={user?.avatarUrl} className="h-7 w-7 text-[10px]" />
              <div className="hidden min-w-0 sm:block">
                <p className="max-w-[120px] truncate text-xs font-semibold text-white">{user?.name ?? "Admin"}</p>
                <p className="max-w-[120px] truncate text-[9px] font-bold uppercase tracking-[0.14em] text-flame-300">
                  {user?.roles.map(roleLabel).join(", ") || "Administrator"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 transition hover:bg-red-500/10 hover:text-red-300"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="min-h-[calc(100dvh-4rem)] bg-mist p-4 text-slate-800 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
