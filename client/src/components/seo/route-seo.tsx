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
    description:
      "Acticos Sports & Events is a sports management and event experiences company organising world-class cricket tournaments and sporting events across India.",
  },
  "/about/sport-events": {
    title: "Sports & Events",
    description:
      "Acticos Sports & Events is a sports management and event experiences company organising world-class cricket tournaments and sporting events.",
  },
  "/about/leadership": {
    title: "Leadership Team",
    description: "Meet the leadership team building ACTICOS Sports and Events and growing cricket participation across India.",
  },
  "/about/clients": {
    title: "Our Clients",
    description:
      "Leading corporates, banks, consultancies and brands trust ACTICOS Sports and Events for sporting events and employee engagement activities.",
  },
  "/about/bharat-army": {
    title: "Bharat Army Cricket Club",
    description: "Bharat Army Cricket Club by ACTICOS Sports and Events — fan-first cricket, community matches and city leagues.",
  },
  "/about/careers": {
    title: "Careers",
    description: "Build your career with ACTICOS Sports and Events. Explore opportunities in cricket operations and event management.",
  },
  "/business-verticals": {
    title: "Business Verticals",
    description:
      "ActiCAST broadcasting and live streaming, ActiSCORE sports technology and cricket scoring, ActiEVENTS end-to-end event management and ActiSPORTS turnkey sports management.",
  },
  "/services": {
    title: "Our Services",
    description: "Corporate cricket events, community sports events, domestic tours and international cricket tours by ACTICOS Sports and Events.",
  },
  "/services/corporate-sports-events": {
    title: "Corporate Sports Events",
    description: "Corporate cricket tournaments and company sports events with fixtures and team management by ACTICOS.",
  },
  "/services/community-sports-events": {
    title: "Community & Associations Sport Events",
    description:
      "Community and association cricket leagues, society championships and neighbourhood sports events managed end-to-end by ACTICOS Sports and Events.",
  },
  "/services/cricket-tours": {
    title: "Cricket Tours",
    description:
      "Domestic and international cricket tours organised by ACTICOS Sports and Events — fixtures, grounds, officials, travel and hospitality.",
  },
  "/services/donate-your-gear": {
    title: "Donate Your Gear",
    description:
      "Donate pre-loved cricket kit — bats, pads, gloves, helmets and shoes — and help equip young players through the Acticos community programme.",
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
    description: "BAPL corporate and open cricket leagues managed by ACTICOS Sports and Events, with fixtures and teams.",
  },
  "/bapl/tournaments": {
    title: "BAPL Tournaments & Leagues",
    description: "Browse every BAPL open and corporate cricket league, tournament fixtures and team registrations.",
  },
  "/tournaments": {
    title: "Cricket Tournaments",
    description: "Explore upcoming, live and completed cricket tournaments managed by ACTICOS Sports and Events.",
  },
  "/news": {
    title: "Cricket News & Updates",
    description: "Latest tournament news, league updates and announcements from ACTICOS Sports and Events.",
  },
  "/images": {
    title: "Images",
    description:
      "Photo gallery of ACTICOS tournaments, corporate events, community activities and the people behind them.",
  },
  "/contact": {
    title: "Contact Us",
    description: "Contact ACTICOS Sports and Events for tournament registration, corporate cricket events and partnerships.",
  },
  "/privacy-policy": {
    title: "Privacy Policy",
    description:
      "How Acticos Sports and Events collects, uses, shares and protects personal information across its website and events.",
  },
  "/terms-of-service": {
    title: "Terms of Service",
    description:
      "The terms that apply when you use the Acticos Sports and Events website, register a team or take part in an event.",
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
    description: "Your ACTICOS dashboard with matches, teams, tournaments and your digital ID card.",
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
    (pathname.startsWith("/verify/")
      ? {
          title: "Digital ID Verification",
          description: "Verify an ACTICOS Sports and Events digital member ID card.",
          noIndex: true,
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
