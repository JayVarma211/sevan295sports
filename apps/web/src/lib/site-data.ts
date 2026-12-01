import {
  Award,
  Briefcase,
  CalendarDays,
  Flag,
  Globe2,
  HeartHandshake,
  Megaphone,
  Newspaper,
  Plane,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { TournamentArtVariant } from "@/lib/home-data";
import type { Tone } from "@/lib/tone";

export type Service = {
  slug: string;
  title: string;
  icon: LucideIcon;
  tone: Tone;
  tagline: string;
  description: string;
  highlights: string[];
  features: { title: string; description: string }[];
  stats: { value: string; label: string }[];
};

export const services: Service[] = [
  {
    slug: "corporate-sports-events",
    title: "Corporate Sports Events",
    icon: Briefcase,
    tone: "flame",
    tagline: "High-energy tournaments for teams that play to win.",
    description:
      "From employee box-cricket leagues to branded multi-sport days, we plan, produce and score every moment so your teams can focus on the game.",
    highlights: ["Employee leagues & box cricket", "Brand activations & sponsorships", "Venue, officiating & live scoring"],
    features: [
      { title: "Turnkey event management", description: "Venue, fixtures, officials, equipment and on-ground production handled end to end." },
      { title: "Live scoring & leaderboards", description: "Ball-by-ball updates, scorecards and leaderboards your teams can follow in real time." },
      { title: "Hospitality & production", description: "Branding, photography, commentary and awards that make the day feel professional." },
    ],
    stats: [
      { value: "120+", label: "Events delivered" },
      { value: "5K+", label: "Participants" },
      { value: "20+", label: "Cities" },
    ],
  },
  {
    slug: "community-sports-events",
    title: "Community Sports Events",
    icon: Users,
    tone: "amber",
    tagline: "Building stronger neighbourhoods through cricket.",
    description:
      "Grassroots leagues, school programs and community festivals designed to make cricket accessible, organised and genuinely fun.",
    highlights: ["Grassroots cricket leagues", "School & academy programs", "Community festivals"],
    features: [
      { title: "Local league setup", description: "Team registration, grouping, fixtures and points tables built for your neighbourhood." },
      { title: "Coaching & development", description: "Structured practice sessions and match exposure for young and emerging players." },
      { title: "Community engagement", description: "Family days, fan zones and local partnerships that bring people together." },
    ],
    stats: [
      { value: "80+", label: "Community events" },
      { value: "3K+", label: "Young players" },
      { value: "25+", label: "Cities" },
    ],
  },
  {
    slug: "international-cricket-tour",
    title: "International Cricket Tour",
    icon: Globe2,
    tone: "sky",
    tagline: "Take your game beyond borders.",
    description:
      "Curated overseas tours for clubs, academies and corporate sides — fixtures, grounds, practice and travel coordinated in one place.",
    highlights: ["Overseas tours & fixtures", "Grounds & practice facilities", "Travel & stay coordination"],
    features: [
      { title: "Match scheduling", description: "Competitive fixtures matched to your squad's level across multiple formats." },
      { title: "Training & facilities", description: "Access to quality grounds, nets and local coaching support." },
      { title: "Travel coordination", description: "Flights, accommodation, transfers and on-tour support from our team." },
    ],
    stats: [
      { value: "18", label: "Destinations" },
      { value: "40+", label: "Tours planned" },
      { value: "1.2K", label: "Travellers" },
    ],
  },
  {
    slug: "domestic-cricket-tour",
    title: "Domestic Cricket Tour",
    icon: Flag,
    tone: "emerald",
    tagline: "Compete across India, city by city.",
    description:
      "Multi-city domestic tours and invitational tournaments for teams looking for consistent, competitive match practice.",
    highlights: ["City-to-city tournaments", "Multi-format fixtures", "Scouting & selection"],
    features: [
      { title: "Tournament trails", description: "Series across cities with proper standings and knockout stages." },
      { title: "Format flexibility", description: "T20, T10 and one-day fixtures tailored to your team's calendar." },
      { title: "Talent scouting", description: "Performance data and reports that help players get noticed." },
    ],
    stats: [
      { value: "30+", label: "Cities covered" },
      { value: "200+", label: "Fixtures" },
      { value: "600+", label: "Teams hosted" },
    ],
  },
];

export const aboutStats = [
  { value: "120+", label: "Tournaments" },
  { value: "12K+", label: "Players" },
  { value: "600+", label: "Teams" },
  { value: "25+", label: "Cities" },
];

export const aboutValues: { title: string; description: string; icon: LucideIcon; tone: Tone }[] = [
  { title: "Excellence", description: "Professional standards on and off the field — from fixtures to final presentation.", icon: Trophy, tone: "flame" },
  { title: "Community First", description: "Cricket grows when local clubs, academies and fans grow together.", icon: HeartHandshake, tone: "amber" },
  { title: "Integrity", description: "Transparent scoring, fair fixtures and decisions that stand up to scrutiny.", icon: ShieldCheck, tone: "sky" },
  { title: "Innovation", description: "Live scoring, analytics and digital experiences that make every match count.", icon: Sparkles, tone: "violet" },
];

export const leadership = [
  { name: "Arjun Mehta", role: "Founder & CEO", initials: "AM", tone: "flame" as Tone, city: "Mumbai", bio: "Built ACTICOS Sports and Events to give every local tournament a professional stage." },
  { name: "Riya Sharma", role: "Head of Operations", initials: "RS", tone: "amber" as Tone, city: "Delhi", bio: "Runs the operating rhythm behind 120+ events and multi-city tours." },
  { name: "Karan Patel", role: "Tournament Director", initials: "KP", tone: "sky" as Tone, city: "Ahmedabad", bio: "Fixtures, formats and on-ground delivery across every ACTICOS competition." },
  { name: "Neha Verma", role: "Marketing Lead", initials: "NV", tone: "violet" as Tone, city: "Bengaluru", bio: "Tells the stories that bring players, teams and fans into the game." },
  { name: "Vikram Singh", role: "Head of Cricket", initials: "VS", tone: "emerald" as Tone, city: "Pune", bio: "Technical direction, scoring standards and player development pathways." },
  { name: "Ananya Rao", role: "Partnerships Lead", initials: "AR", tone: "navy" as Tone, city: "Hyderabad", bio: "Connects brands, academies and communities with the right opportunities." },
];

export const careers = [
  { title: "Tournament Operations Executive", department: "Operations", location: "Mumbai", type: "Full-time", description: "Coordinate fixtures, venues, officials and match-day operations across tournaments." },
  { title: "Cricket Scoring Analyst", department: "Analytics", location: "Remote", type: "Full-time", description: "Maintain live scoring quality, build match reports and analyse player performance." },
  { title: "Social Media & Content Associate", department: "Marketing", location: "Delhi", type: "Full-time", description: "Create match-day content, reels and campaign copy for ACTICOS channels." },
  { title: "Event Production Intern", department: "Production", location: "Mumbai", type: "Internship", description: "Support event setup, production and on-ground hospitality during tournament weekends." },
];

export const newsItems: { id: string; title: string; category: string; date: string; excerpt: string; tone: Tone; icon: LucideIcon }[] = [
  { id: "n1", title: "Summer Cup 2025 registrations are now open", category: "Tournament", date: "18 May 2025", excerpt: "16 teams. Three weeks of cricket. One champion. Register your squad before 05 June.", tone: "flame", icon: Trophy },
  { id: "n2", title: "Champions League crosses 1,000 live viewers", category: "Live", date: "14 May 2025", excerpt: "Ball-by-ball scoring and real-time leaderboards are bringing more fans to every game.", tone: "sky", icon: Megaphone },
  { id: "n3", title: "Bharat Army Cricket Club expands to 40 cities", category: "Community", date: "09 May 2025", excerpt: "The club's fan-first cricket network is now active in 40 cities across India.", tone: "amber", icon: Users },
  { id: "n4", title: "Domestic tour announced: Mumbai to Hyderabad", category: "Tour", date: "02 May 2025", excerpt: "A six-match T20 trail across three cities is open for club and academy teams.", tone: "emerald", icon: Plane },
  { id: "n5", title: "New scoring standards for all ACTICOS events", category: "Announcement", date: "26 Apr 2025", excerpt: "Every match will use the updated event audit and score-correction workflow.", tone: "violet", icon: ShieldCheck },
  { id: "n6", title: "Community Cup finale breaks participation records", category: "Community", date: "21 Apr 2025", excerpt: "24 teams, 36 matches and a packed final at the Hyderabad community ground.", tone: "navy", icon: Star },
];

export const events = [
  { title: "Summer Cup 2025", date: "15 Jun – 30 Jun 2025", city: "Mumbai", type: "Tournament", description: "The flagship T20 tournament for clubs and corporate sides." },
  { title: "Corporate Box Cricket Night", date: "05 Jul 2025", city: "Pune", type: "Corporate", description: "A one-evening knockout for corporate teams and employee leagues." },
  { title: "Bharat Army Fan Meet", date: "19 Jul 2025", city: "Delhi", type: "Community", description: "An open fan evening with players, quizzes and live cricket screenings." },
];

export type TournamentStatus = "Upcoming" | "Live" | "Completed";

export type Tournament = {
  id: string;
  slug: string;
  name: string;
  dateRange: string;
  city: string;
  art: TournamentArtVariant;
  status: TournamentStatus;
  teams: number;
  format: string;
  prize: string;
  imageUrl?: string | null;
};

export const contactChannels = [
  { title: "Email us", value: "hello@seven295sports.com", icon: Megaphone, tone: "flame" as Tone },
  { title: "Call us", value: "+91 98765 43210", icon: Zap, tone: "amber" as Tone },
  { title: "Visit us", value: "ACTICOS Sports and Events HQ, Andheri East, Mumbai 400069", icon: Target, tone: "sky" as Tone },
  { title: "Working hours", value: "Mon – Sat · 10:00 – 19:00 IST", icon: CalendarDays, tone: "emerald" as Tone },
];

export const clubStats = [
  { value: "2,500+", label: "Members" },
  { value: "40+", label: "Cities" },
  { value: "15", label: "Trophies" },
  { value: "8", label: "Countries" },
];

export const clubPillars: { title: string; description: string; icon: LucideIcon; tone: Tone }[] = [
  { title: "Play", description: "Regular fixtures and tournaments for members across every skill level.", icon: Trophy, tone: "flame" },
  { title: "Support", description: "A fan-first community that travels, cheers and shows up for the game.", icon: Users, tone: "amber" },
  { title: "Grow", description: "Academies, coaching and pathways that turn passion into performance.", icon: Award, tone: "emerald" },
];

export const processSteps = [
  { title: "Discover", description: "We understand your teams, goals, dates and budget.", icon: Target },
  { title: "Plan", description: "Fixtures, venues, formats and operations are locked in.", icon: CalendarDays },
  { title: "Play", description: "Match days run smoothly with live scoring and on-ground support.", icon: Trophy },
  { title: "Review", description: "Scorecards, stats and reports are delivered after the final.", icon: Newspaper },
];

export const faqs = [
  { q: "How do I register a team?", a: "Create an account, add your team and players, then choose an open tournament from the BAPL list." },
  { q: "Who can participate?", a: "Clubs, academies, corporate teams and community sides can register depending on the tournament format." },
  { q: "Do you provide live scoring?", a: "Yes. Every ACTICOS-managed match includes ball-by-ball scoring and a public match centre." },
  { q: "Can you organise a private tour?", a: "Absolutely. Share your dates and destination and our team will build a custom tour plan." },
];

export const serviceIconFallback = Briefcase;
