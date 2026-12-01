import { useLocation } from "react-router-dom";

import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, useSeo } from "@/lib/seo";

type RouteEntry = {
  title: string;
  description: string;
  noIndex?: boolean;
};

const routes: Record<string, RouteEntry> = {
  "/": {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  "/about": {
    title: "About Us",
    description: "Learn about ACTICOS Sports and Events, our cricket tournament platform and the team behind India's community and corporate cricket experiences.",
  },
  "/about/sport-events": {
    title: "Sport & Events",
    description: "Cricket tournaments, corporate sports events, community leagues and international tours managed by ACTICOS Sports and Events.",
  },
  "/about/leadership": {
    title: "Leadership Team",
    description: "Meet the leadership team building ACTICOS Sports and Events and growing cricket participation across India.",
  },
  "/about/bharat-army": {
    title: "Bharat Army Cricket Club",
    description: "Bharat Army Cricket Club by ACTICOS Sports and Events — fan-first cricket, community matches and city leagues.",
  },
  "/about/careers": {
    title: "Careers",
    description: "Build your career with ACTICOS Sports and Events. Explore opportunities in cricket operations, scoring and event management.",
  },
  "/services": {
    title: "Our Services",
    description: "Corporate cricket events, community sports events, domestic tours and international cricket tours by ACTICOS Sports and Events.",
  },
  "/services/corporate-sports-events": {
    title: "Corporate Sports Events",
    description: "Corporate cricket tournaments and company sports events with live scoring, fixtures and team management by ACTICOS.",
  },
  "/services/community-sports-events": {
    title: "Community Sports Events",
    description: "Community cricket leagues and neighbourhood sports events managed end-to-end by ACTICOS Sports and Events.",
  },
  "/services/international-cricket-tour": {
    title: "International Cricket Tour",
    description: "International cricket tours and playing experiences organised by ACTICOS Sports and Events.",
  },
  "/services/domestic-cricket-tour": {
    title: "Domestic Cricket Tour",
    description: "Domestic cricket tours across India with fixtures, venues and event support from ACTICOS Sports and Events.",
  },
  "/bapl": {
    title: "BAPL — Bharat Army Premier League",
    description: "BAPL corporate and open cricket leagues managed by ACTICOS Sports and Events, with fixtures, teams and live scoring.",
  },
  "/bapl/tournaments": {
    title: "BAPL Tournaments & Leagues",
    description: "Browse every BAPL open and corporate cricket league, tournament fixtures and team registrations.",
  },
  "/tournaments": {
    title: "Cricket Tournaments",
    description: "Explore upcoming, live and completed cricket tournaments managed by ACTICOS Sports and Events.",
  },
  "/players": {
    title: "Player Directory",
    description: "Browse registered cricket players, their teams, roles, batting and bowling statistics across ACTICOS tournaments.",
  },
  "/teams": {
    title: "Cricket Teams",
    description: "Meet the cricket teams competing in ACTICOS Sports and Events tournaments and leagues.",
  },
  "/stats": {
    title: "Cricket Statistics & Leaderboards",
    description: "Live cricket standings, top run scorers, leading wicket takers and player statistics from ACTICOS tournaments.",
  },
  "/news": {
    title: "Cricket News & Updates",
    description: "Latest tournament news, league updates and announcements from ACTICOS Sports and Events.",
  },
  "/contact": {
    title: "Contact Us",
    description: "Contact ACTICOS Sports and Events for tournament registration, corporate cricket events and partnerships.",
  },
  "/live": {
    title: "Live Cricket Scores",
    description: "Follow live cricket scores, match centres and ball-by-ball updates from ACTICOS tournaments.",
  },
  "/login": {
    title: "Login",
    description: "Login to your ACTICOS Sports and Events account to manage your team, profile and tournaments.",
    noIndex: true,
  },
  "/register": {
    title: "Register",
    description: "Create your ACTICOS Sports and Events account, player profile or team registration.",
    noIndex: true,
  },
  "/dashboard": {
    title: "My Dashboard",
    description: "Your ACTICOS player dashboard with matches, teams, tournaments and cricket statistics.",
    noIndex: true,
  },
  "/dashboard/profile": {
    title: "My Profile",
    description: "Manage your ACTICOS player profile, contact details and kit preferences.",
    noIndex: true,
  },
  "/dashboard/id-card": {
    title: "Player ID Card",
    description: "View and download your ACTICOS player ID card.",
    noIndex: true,
  },
};

export function RouteSeo() {
  const { pathname } = useLocation();
  const entry =
    routes[pathname] ??
    (pathname.startsWith("/matches/")
      ? {
          title: "Match Centre",
          description: "Live cricket scores, match centre and ball-by-ball updates from ACTICOS tournaments.",
        }
      : undefined);

  useSeo({
    enabled: Boolean(entry),
    title: entry?.title,
    description: entry?.description ?? DEFAULT_DESCRIPTION,
    path: pathname,
    noIndex: entry?.noIndex ?? false,
  });

  return null;
}
