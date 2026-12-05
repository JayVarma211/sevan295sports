import {
  Activity,
  Award,
  Briefcase,
  Building2,
  CalendarDays,
  Camera,
  Flag,
  Globe2,
  HeartHandshake,
  Home,
  Megaphone,
  Newspaper,
  Plane,
  ShieldCheck,
  Smile,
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
  ctaLabel?: string;
  highlights: string[];
  features: { title: string; description: string }[];
  stats: { value: string; label: string }[];
  hrSection?: {
    whyTitle: string;
    whyIntro: string[];
    benefits: string[];
    leaderTitle: string;
    leaderQuote: string;
    leaderParagraphs: string[];
    leaderClosing: string;
  };
  communitySection?: {
    eyebrow: string;
    title: string;
    description: string;
    programs: {
      icon: LucideIcon;
      title: string;
      subtitle: string;
      description: string;
    }[];
    quoteTitle: string;
    quoteText: string;
    quoteClosing: string;
  };
};

export const services: Service[] = [
  {
    slug: "corporate-sports-events",
    title: "Corporate Sports & Events",
    icon: Briefcase,
    tone: "flame",
    tagline: "Premium turnkey management for corporate tournaments and team events.",
    description:
      "We provide a fully managed, turnkey solution for corporate sports tournaments, employee engagement programs, wellness initiatives, team-building activities, and large-scale corporate events. From concept and planning to flawless execution, our experienced team manages every operational detail.",
    ctaLabel: "Plan a Corporate Event",
    highlights: [
      "Increase employee engagement and participation",
      "Strengthen teamwork and workplace culture",
      "Support employee wellness initiatives",
      "Enhance employer branding",
      "Improve cross-functional collaboration",
      "Reduce planning workload through a single point of contact",
      "Deliver memorable employee experiences",
      "Detailed post-event reports, media assets and participation analytics",
    ],
    features: [
      { title: "Turnkey event management", description: "Venue, fixtures, officials, equipment and on-ground production handled end to end." },
      { title: "Live scoring & leaderboards", description: "Ball-by-ball updates, scorecards and leaderboards your teams can follow in real time." },
      { title: "HR & communications alignment", description: "An experienced team acting as an extension of your HR, Admin and Corporate Comms teams." },
    ],
    stats: [
      { value: "120+", label: "Events delivered" },
      { value: "5K+", label: "Participants" },
      { value: "20+", label: "Cities" },
    ],
    hrSection: {
      whyTitle: "Why HR Teams Choose Us",
      whyIntro: [
        "We understand that successful corporate events are measured not only by flawless execution but by their lasting impact on employee engagement, organizational culture, and business relationships.",
        "Our experienced team becomes an extension of your HR, Administration, and Corporate Communications departments, ensuring every event is professionally managed from planning through post-event reporting.",
      ],
      benefits: [
        "Increase employee engagement and participation",
        "Strengthen teamwork and workplace culture",
        "Support employee wellness initiatives",
        "Enhance employer branding",
        "Improve cross-functional collaboration",
        "Reduce planning workload through a single point of contact",
        "Deliver memorable employee experiences",
        "Receive detailed post-event reports, media assets, participation analytics, and feedback insights",
      ],
      leaderTitle: "A Message to HR Leaders",
      leaderQuote: "People build organizations, and meaningful experiences build stronger people.",
      leaderParagraphs: [
        "Today's employees value workplaces that invest in their well-being, celebrate achievements, and create opportunities to connect beyond everyday responsibilities. A thoughtfully designed sports or corporate event is more than just an activity — it is a powerful tool for building trust, encouraging collaboration, improving morale, and strengthening company culture.",
        "Our mission is to help organizations create unforgettable experiences that inspire employees, reinforce organizational values, and leave a lasting positive impact. From intimate team-building sessions to large-scale corporate festivals and sports championships, we deliver every event with creativity, professionalism, and precision.",
      ],
      leaderClosing:
        "Let's create experiences your employees will remember, your leadership will appreciate, and your organization will be proud of.",
    },
  },
  {
    slug: "community-sports-events",
    title: "Community Sports Events",
    icon: Users,
    tone: "amber",
    tagline: "Sports, wellness and celebrations for residential societies and neighbourhoods.",
    description:
      "From residential society leagues and business park festivals to family carnivals, wellness runs and cultural celebrations, we bring communities together through professionally managed events.",
    ctaLabel: "Plan a Community Event",
    highlights: [
      "Residential society & inter-apartment leagues",
      "Commercial & business park sports festivals",
      "Carnivals, wellness & cultural celebrations",
      "HD broadcast, photography & custom branding",
    ],
    features: [
      { title: "Society & park leagues", description: "Tailored multi-season tournaments and building-wide athletic challenges for families and neighbours." },
      { title: "Wellness & family festivals", description: "Yoga sessions, structured runs, kids zones, senior activities and annual cultural celebrations." },
      { title: "Professional production", description: "Certified coordinators, referees, photography, live updates, custom merchandise and award trophies." },
    ],
    stats: [
      { value: "80+", label: "Community events" },
      { value: "3K+", label: "Participants" },
      { value: "25+", label: "Cities" },
    ],
    communitySection: {
      eyebrow: "What we organize",
      title: "Experiences built for every neighbourhood",
      description: "Comprehensive sports, wellness and lifestyle celebrations delivered directly to your residential or commercial community.",
      programs: [
        {
          icon: Home,
          title: "Residential Society Leagues",
          subtitle: "Inter-Apartment Championships",
          description: "Tailored multi-season tournaments that engage families and create strong neighborly camaraderie.",
        },
        {
          icon: Building2,
          title: "Commercial & Business Parks",
          subtitle: "Corporate Sports Festivals",
          description: "Building-wide athletic challenges and sports days designed for modern commercial workspaces.",
        },
        {
          icon: Smile,
          title: "Carnivals & Family Days",
          subtitle: "Kids Zone & Senior Activities",
          description: "Inclusive festivals with customized recreation zones for every generation, from kids to seniors.",
        },
        {
          icon: Trophy,
          title: "Multi-Sport Championships",
          subtitle: "Fitness & Fun Challenges",
          description: "Premium matches in Cricket, Football, Badminton, Pickleball, and collaborative team relays.",
        },
        {
          icon: Activity,
          title: "Community Wellness",
          subtitle: "Yoga & Marathon Events",
          description: "Expert-guided yoga sessions, structured runs, and neighborhood fitness transformation campaigns.",
        },
        {
          icon: Sparkles,
          title: "Cultural Festivals",
          subtitle: "Annual Celebrations",
          description: "End-to-end execution of neighborhood annual day gatherings, traditional festivities, and gala events.",
        },
        {
          icon: Camera,
          title: "Professional Operations",
          subtitle: "HD Broadcast & Photography",
          description: "Full event support with certified coordinators, referees, photography, and live updates.",
        },
        {
          icon: Award,
          title: "Customized Branding",
          subtitle: "Sponsors & Ceremonies",
          description: "High-end corporate sponsor opportunities, custom team merchandise, and custom award trophies.",
        },
      ],
      quoteTitle: "Fostering Vibrant Neighborhood Connections",
      quoteText:
        "A vibrant community is built on shared moments. By bringing sports, wellness, and lifestyle celebrations directly to your residential doors, we create active spaces where neighbors become lifelong friends and families build lasting memories.",
      quoteClosing: "Let's create an unforgettable experience that brings everyone together.",
    },
  },
  {
    slug: "international-cricket-tour",
    title: "International Cricket Tour",
    icon: Globe2,
    tone: "sky",
    tagline: "Premium overseas tours — from flights to turf stadiums.",
    description:
      "Our International Cricket Tour package offers amateur, corporate, and academy squads the chance to travel overseas, experience playing on historical international pitches, and compete against foreign cricket clubs. We coordinate all logistics from flights to turf stadiums.",
    highlights: [
      "Matches in cricket hubs like UK, UAE, Sri Lanka, and Australia",
      "Customized tour clothing & professional training sessions",
      "Accommodations at premium hotels with full meal plans",
      "Bilateral trophies and tournament organization",
      "Guided sightseeing and leisure excursions included",
      "Visa coordination, ground transport, and flight booking assistance",
    ],
    features: [
      { title: "Global cricket hubs", description: "Competitive fixtures against overseas clubs in the UK, UAE, Sri Lanka and Australia." },
      { title: "Tour kit & training", description: "Customized tour apparel, net sessions and bilateral trophy organization." },
      { title: "End-to-end travel logistics", description: "Visa coordination, flights, premium hotels with full meal plans, ground transport and excursions." },
    ],
    stats: [
      { value: "4+", label: "Cricket hubs" },
      { value: "40+", label: "Tours planned" },
      { value: "1.2K", label: "Travellers" },
    ],
  },
  {
    slug: "domestic-cricket-tour",
    title: "Domestic Cricket Tour",
    icon: Flag,
    tone: "emerald",
    tagline: "Professional-grade tournaments across India's top cricketing cities.",
    description:
      "Our Domestic Cricket Tour packages bring professional-grade tournament structures to top cricketing cities like Mumbai, Pune, Goa, and Bangalore. Players compete on elite turf grounds with live ball-by-ball scoring, BCCI-certified umpires, custom colored apparel, and HD match broadcasting.",
    highlights: [
      "Access to standard turf grounds and stadium lights",
      "Live scoring updates on CricHeroes & video recordings",
      "Match analysis, MVP awards, and statistics tracking",
      "Professional BCCI-certified umpires and match referees",
      "Custom club jerseys and high-quality league cricket balls",
      "Local transport and catering during match days",
    ],
    features: [
      { title: "Elite turf & floodlights", description: "Play on standard turf grounds under stadium lights across Mumbai, Pune, Goa and Bangalore." },
      { title: "Certified officiating & broadcast", description: "BCCI-certified umpires, match referees, HD match broadcasting and live ball-by-ball scoring." },
      { title: "Match-day operations", description: "Custom club jerseys, quality league balls, MVP awards, local transport and catering." },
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
  { value: "105+", label: "Active members" },
  { value: "2019", label: "Founded in Mumbai" },
  { value: "10", label: "Starting players" },
  { value: "3 / 5 / 7", label: "Bilateral series" },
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
