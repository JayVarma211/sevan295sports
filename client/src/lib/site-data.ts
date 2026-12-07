import type { TournamentArtVariant } from "@/lib/home-data";

export type Service = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  ctaLabel?: string;
  highlights: string[];
  features: { title: string; description: string }[];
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
    tagline: "Turnkey management for corporate tournaments and team events.",
    description:
      "We provide a fully managed, turnkey solution for corporate sports tournaments, employee engagement programs, wellness initiatives, team-building activities, and large-scale corporate events. From concept and planning to seamless execution, our experienced team manages every operational detail.",
    ctaLabel: "Plan a Corporate Event",
    highlights: [
      "Increase employee engagement and participation",
      "Strengthen teamwork and workplace culture",
      "Support employee wellness initiatives",
      "Enhance employer branding",
      "Improve cross-functional collaboration",
      "Reduce planning workload through a single point of contact",
      "Deliver memorable employee experiences",
      "Detailed post-event reports and media assets",
    ],
    features: [
      {
        title: "Turnkey event management",
        description: "Venue selection, fixtures, officials, equipment, and on-ground production handled end to end.",
      },
      {
        title: "Hospitality & ceremonies",
        description: "Custom team kits, match-day hospitality, presentation stages, and awards managed smoothly.",
      },
      {
        title: "HR & communications alignment",
        description: "An experienced team acting as an extension of your HR, Admin, and Corporate Comms departments.",
      },
    ],
    hrSection: {
      whyTitle: "Why HR Teams Choose Us",
      whyIntro: [
        "We understand that successful corporate events are measured not only by smooth execution but by their lasting impact on employee engagement, organizational culture, and business relationships.",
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
        "Receive detailed post-event reports and media assets",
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
    tagline: "Sports, wellness, and celebrations for residential societies and neighbourhoods.",
    description:
      "From residential society leagues and business park festivals to family carnivals, wellness runs, and cultural celebrations, we bring communities together through professionally managed events.",
    ctaLabel: "Plan a Community Event",
    highlights: [
      "Residential society & inter-apartment leagues",
      "Commercial & business park sports festivals",
      "Carnivals, wellness & cultural celebrations",
      "Photography, videography & custom branding",
    ],
    features: [
      {
        title: "Society & park leagues",
        description: "Tailored multi-season tournaments and building-wide athletic challenges for families and neighbours.",
      },
      {
        title: "Wellness & family festivals",
        description: "Yoga sessions, structured runs, kids zones, senior activities, and annual cultural celebrations.",
      },
      {
        title: "Professional production",
        description: "Certified coordinators, referees, event photography, custom merchandise, and award trophies.",
      },
    ],
    communitySection: {
      eyebrow: "What we organize",
      title: "Experiences built for every neighbourhood",
      description:
        "Sports, wellness, and lifestyle celebrations delivered directly to your residential or commercial community.",
      programs: [
        {
          title: "Residential Society Leagues",
          subtitle: "Inter-Apartment Championships",
          description: "Tailored multi-season tournaments that engage families and build lasting neighbourly camaraderie.",
        },
        {
          title: "Commercial & Business Parks",
          subtitle: "Corporate Sports Festivals",
          description: "Building-wide athletic challenges and sports days designed for modern commercial workspaces.",
        },
        {
          title: "Carnivals & Family Days",
          subtitle: "Kids Zone & Senior Activities",
          description: "Inclusive festivals with customized recreation zones for every generation, from kids to seniors.",
        },
        {
          title: "Multi-Sport Championships",
          subtitle: "Fitness & Fun Challenges",
          description: "Structured events in Cricket, Football, Badminton, Pickleball, and collaborative team relays.",
        },
        {
          title: "Community Wellness",
          subtitle: "Yoga & Marathon Events",
          description: "Expert-guided yoga sessions, structured runs, and neighborhood fitness campaigns.",
        },
        {
          title: "Cultural Festivals",
          subtitle: "Annual Celebrations",
          description: "End-to-end execution of neighborhood annual day gatherings, festivities, and gala events.",
        },
        {
          title: "Professional Operations",
          subtitle: "Coordinators & Photography",
          description: "Full event support with certified coordinators, referees, event coverage, and hospitality.",
        },
        {
          title: "Customized Branding",
          subtitle: "Sponsors & Ceremonies",
          description: "Sponsor integration, custom team merchandise, and bespoke award trophies.",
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
    tagline: "Overseas tours — from flights to turf stadiums.",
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
      {
        title: "Global cricket hubs",
        description: "Competitive fixtures against overseas clubs in the UK, UAE, Sri Lanka, and Australia.",
      },
      {
        title: "Tour kit & training",
        description: "Customized tour apparel, net sessions, and bilateral trophy organization.",
      },
      {
        title: "End-to-end travel logistics",
        description: "Visa coordination, flights, hotels with full meal plans, ground transport, and excursions.",
      },
    ],
  },
  {
    slug: "domestic-cricket-tour",
    title: "Domestic Cricket Tour",
    tagline: "Organized cricket tours and tournaments across India's cricketing cities.",
    description:
      "Our Domestic Cricket Tour packages bring structured tournament operations to leading cricketing cities including Mumbai, Pune, Goa, and Bangalore. Squads compete on quality turf grounds with certified umpires, custom jerseys, and full match-day hospitality.",
    highlights: [
      "Access to turf grounds and floodlit venues",
      "Official BCCI-certified umpires and match referees",
      "Custom club jerseys and match-grade cricket balls",
      "Local ground transport and catering during match days",
      "Dedicated tour manager and full itinerary coordination",
      "Post-tour photography and highlight galleries",
    ],
    features: [
      {
        title: "Turf & floodlit venues",
        description: "Compete on curated turf grounds across Mumbai, Pune, Goa, and Bangalore.",
      },
      {
        title: "Certified officiating",
        description: "Experienced umpires, match referees, and smooth schedule coordination.",
      },
      {
        title: "Match-day operations",
        description: "Custom club jerseys, quality league balls, trophies, local transport, and catering.",
      },
    ],
  },
];

export const aboutValues: { title: string; description: string }[] = [
  {
    title: "Precision Operations",
    description: "Every venue, fixture slot, umpire roster, and ground setup managed with strict operational discipline.",
  },
  {
    title: "Community First",
    description: "Cricket thrives when local clubs, corporate workplaces, and residential communities share well-run stages.",
  },
  {
    title: "Fair Play & Governance",
    description: "Consistent rules, certified match officials, and clear communication with every participating captain.",
  },
  {
    title: "Memorable Experience",
    description: "From opening-day hospitality to final presentation ceremonies, every detail honours the players.",
  },
];

// Real founding team of Bharat Army Cricket Club, the community club behind
// ACTICOS tournaments. Names match the club history published on the site.
export const leadership = [
  {
    name: "Ankit",
    role: "Founder, Bharat Army Cricket Club",
    initials: "AN",
    city: "Mumbai",
    bio: "Co-founded the club in 2019 to give working cricketers a regular, competitive leather-ball stage.",
  },
  {
    name: "Viral",
    role: "Co-Founder, Bharat Army Cricket Club",
    initials: "VI",
    city: "Mumbai",
    bio: "Drives club operations, weekend fixtures, and the member experience across every season.",
  },
  {
    name: "Bhavesh",
    role: "Co-Founder, Bharat Army Cricket Club",
    initials: "BH",
    city: "Mumbai",
    bio: "Leads team building, outstation tours, and tournament participation for the club community.",
  },
];

// Openings are published by the operations team. Keep this empty until a role
// is actually open rather than showing placeholder jobs.
export const careers: {
  title: string;
  department: string;
  location: string;
  type: string;
  description: string;
}[] = [];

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
  { title: "Email", value: "hello@seven295sports.com" },
  { title: "Phone", value: "+91 98765 43210" },
  { title: "Headquarters", value: "Andheri East, Mumbai 400069" },
  { title: "Hours", value: "Mon – Sat · 10:00 – 19:00 IST" },
];

export const processSteps = [
  {
    title: "Discover",
    description: "We align on your squad format, event goals, preferred dates, and budget.",
  },
  {
    title: "Plan",
    description: "Turf venues, certified umpires, kits, schedules, and hospitality are locked in.",
  },
  {
    title: "Execute",
    description: "Dedicated operations captains run match days smoothly from check-in to presentation.",
  },
  {
    title: "Deliver",
    description: "Post-event reports, photography, and feedback wrap up every edition cleanly.",
  },
];

export const faqs = [
  {
    q: "How do I register a team?",
    a: "Create an account, then choose an open tournament from our tournaments directory to enter your squad as Captain or join an existing team as a Player.",
  },
  {
    q: "Who can participate?",
    a: "Clubs, academies, corporate teams, and residential society sides can participate depending on the division and format.",
  },
  {
    q: "What events do you organise?",
    a: "We manage open & corporate cricket leagues, residential society carnivals, multi-sport festivals, and domestic or overseas cricket tours.",
  },
  {
    q: "Can you organise a private or corporate tour?",
    a: "Yes. Share your preferred dates, squad size, and destination and our team will prepare a custom itinerary and operational proposal.",
  },
];
