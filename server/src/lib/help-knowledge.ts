export type HelpLink = {
  label: string;
  href: string;
};

export type HelpDoc = {
  id: string;
  title: string;
  keywords: string[];
  answer: string;
  links: HelpLink[];
};

export const helpDocs: HelpDoc[] = [
  {
    id: "getting-started",
    title: "ACTICOS Sports help and getting started",
    keywords: ["help", "start", "getting", "started", "what", "can", "you", "do", "acticos", "assistant", "support", "guide"],
    answer:
      "I can help with tournament registration, team join requests, your digital ID card, profile completion, news and events, and admin workflows.\n\nAsk a question like “How do I register for a tournament?” or “How do I get my digital ID card?”",
    links: [
      { label: "Explore tournaments", href: "/tournaments" },
      { label: "Open dashboard", href: "/dashboard" },
      { label: "Contact support", href: "/contact" },
    ],
  },
  {
    id: "tournament-registration",
    title: "How to register for a tournament",
    keywords: ["register", "registration", "tournament", "join", "enter", "apply", "request", "team", "kaise", "kare"],
    answer:
      "To register for a tournament:\n\n1. Open the tournament from the Tournaments page.\n2. Open the tournament detail page.\n3. Choose your team and submit a registration request.\n4. The tournament admin reviews the request.\n5. After approval, your team appears in the tournament.\n\nYou can track your requests from your dashboard.",
    links: [
      { label: "Browse tournaments", href: "/tournaments" },
      { label: "Open dashboard", href: "/dashboard" },
      { label: "Contact support", href: "/contact" },
    ],
  },
  {
    id: "team-join-request",
    title: "How to join a team",
    keywords: ["join", "team", "request", "membership", "player", "manager", "add", "kaise"],
    answer:
      "To join a team:\n\n1. Open the Teams page and select the team.\n2. Send a join request from the team page.\n3. The team manager or an admin reviews the request.\n4. Once approved, the team appears in your dashboard.\n\nIf the team is not listed, contact the team manager or ACTICOS support.",
    links: [
      { label: "Browse teams", href: "/teams" },
      { label: "Open dashboard", href: "/dashboard" },
      { label: "Contact support", href: "/contact" },
    ],
  },
  {
    id: "digital-id-card",
    title: "How your digital ID card and QR code work",
    keywords: ["id", "card", "digital", "qr", "code", "member", "identity", "scan", "verify", "kaise"],
    answer:
      "Every registered account gets a digital ID card. Open Dashboard → My ID Card to view, print or save it as a PDF.\n\nThe card carries your unique member ID and a QR code. The QR is different for every account and links to your public verification page, so organisers can scan it at check-in.\n\nIf your details are incomplete, open My Profile and add your playing style, initials and jersey details.",
    links: [
      { label: "Open my ID card", href: "/dashboard/id-card" },
      { label: "Complete my profile", href: "/dashboard/profile" },
      { label: "Contact support", href: "/contact" },
    ],
  },
  {
    id: "profile-completion",
    title: "How to complete your profile",
    keywords: ["profile", "complete", "photo", "phone", "details", "edit", "lock", "request", "kaise"],
    answer:
      "Open your dashboard and complete the required profile fields. All fields except the photo are mandatory. Save your profile once; after it is locked, use the edit request option for changes.\n\nIf an edit request is pending, wait for admin approval before submitting another one.",
    links: [
      { label: "Open dashboard", href: "/dashboard" },
      { label: "Contact support", href: "/contact" },
    ],
  },
  {
    id: "admin-match-schedule",
    title: "How to create a match or schedule entry",
    keywords: ["create", "match", "schedule", "fixture", "admin", "team", "venue", "date", "time", "youtube", "kaise"],
    answer:
      "Open Admin → Matches & Schedule and select New match / schedule.\n\nAdd the title, type, status, tournament, teams, date/time, venue and format. You can also paste an optional YouTube live link. Save the entry to publish it to the public schedule.",
    links: [
      { label: "Match schedule", href: "/admin/matches" },
      { label: "Public fixtures", href: "/tournaments" },
    ],
  },
  {
    id: "admin-approvals",
    title: "How to approve tournament or team requests",
    keywords: ["approve", "approval", "request", "registration", "join", "admin", "pending", "team", "tournament", "kaise"],
    answer:
      "Admins can review pending requests from the relevant admin screens. Approve or reject tournament registration requests and team join requests after checking the team, player and tournament details.\n\nIf a request is rejected, the requester can contact support or submit a new request where allowed.",
    links: [
      { label: "Open dashboard", href: "/dashboard" },
      { label: "Contact support", href: "/contact" },
    ],
  },
  {
    id: "tournament-standings",
    title: "Where to see tournament standings",
    keywords: ["standings", "points", "table", "tournament", "team", "rank", "kahan"],
    answer:
      "Open a BAPL tournament or the BAPL overview page to see the current team points table. Tournament detail pages list the participating squads and event specifications.",
    links: [
      { label: "BAPL overview", href: "/bapl" },
      { label: "Tournaments", href: "/tournaments" },
    ],
  },
  {
    id: "news-events",
    title: "Where to find news and events",
    keywords: ["news", "event", "events", "update", "announcement", "article", "kahan"],
    answer:
      "Open the News page for announcements and match stories. Upcoming ACTICOS events and community activities are listed on the same page.",
    links: [{ label: "News", href: "/news" }],
  },
  {
    id: "contact-support",
    title: "Contact ACTICOS support",
    keywords: ["contact", "support", "help", "problem", "issue", "email", "phone", "talk", "human", "kaise"],
    answer:
      "For account, tournament, registration or payment-related help, use the Contact page. Share your name, email and the exact issue so the team can respond faster.",
    links: [
      { label: "Contact support", href: "/contact" },
      { label: "Open dashboard", href: "/dashboard" },
    ],
  },
];

const stopWords = new Set([
  "the", "and", "for", "are", "but", "not", "you", "your", "with", "this", "that", "from", "have", "has", "was", "were", "will", "would", "can", "could", "should", "how", "what", "where", "when", "who", "why", "which", "does", "did", "doing", "about", "into", "onto", "please", "tell", "give", "want", "need", "there", "here", "then", "than", "also", "just", "like",
]);

function tokens(value: string): string[] {
  return (value.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((token) => token.length > 2 && !stopWords.has(token));
}

function scoreDoc(doc: HelpDoc, queryTokens: string[]): number {
  const title = new Set(tokens(doc.title));
  const keywords = new Set(doc.keywords.flatMap(tokens));
  const body = new Set(tokens(doc.answer));
  let score = 0;
  for (const token of queryTokens) {
    if (title.has(token)) score += 4;
    if (keywords.has(token)) score += 3;
    if (body.has(token)) score += 1;
  }
  return score;
}

export function searchHelp(message: string, limit = 3): HelpDoc[] {
  const queryTokens = tokens(message);
  if (queryTokens.length === 0) return [];
  return helpDocs
    .map((doc) => ({ doc, score: scoreDoc(doc, queryTokens) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.doc);
}
