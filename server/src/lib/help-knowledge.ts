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
      "I can help with tournament registration, team join requests, live scores, match centre, YouTube links, scorer access, cricket scoring, profile completion and admin workflows.\n\nAsk a question like “How do I register for a tournament?” or “How does scorer access work?”",
    links: [
      { label: "Explore tournaments", href: "/tournaments" },
      { label: "Live scores", href: "/live" },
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
    id: "live-scores",
    title: "Where to watch live scores and match centre",
    keywords: ["live", "score", "scores", "match", "centre", "center", "commentary", "scorecard", "innings", "watch", "kahan", "dekhe"],
    answer:
      "Open the Live Scores page to see matches in progress. Select any match to open its Match Centre.\n\nThe Match Centre includes live score, recent balls, batting and bowling scorecards, innings tabs, squads and match information. Scores update automatically while scoring is in progress.",
    links: [
      { label: "Live scores", href: "/live" },
      { label: "Upcoming fixtures", href: "/matches" },
      { label: "Tournaments", href: "/tournaments" },
    ],
  },
  {
    id: "youtube-live-link",
    title: "How to watch a match on YouTube",
    keywords: ["youtube", "video", "stream", "live", "watch", "link", "replay", "kahan", "dekhe"],
    answer:
      "If the match has a YouTube link, you will see a “Watch on YouTube” button on the Match Centre and on the Live Scores page.\n\nAdmins add the YouTube link from the match create/edit form. If no button is visible, the match does not have a YouTube link yet.",
    links: [
      { label: "Live scores", href: "/live" },
      { label: "Contact support", href: "/contact" },
    ],
  },
  {
    id: "scorer-access",
    title: "How scorer access and assignment works",
    keywords: ["scorer", "scoring", "access", "assign", "assignment", "role", "permission", "match", "tournament", "kaise", "kaun"],
    answer:
      "Scorer access works in two steps:\n\n1. A superadmin gives the user the Scorer role from Admin → Users.\n2. A superadmin assigns that scorer to a tournament or a single match from Admin → Scorers.\n\nA scorer can only see and score matches assigned to them. If a match returns “not assigned”, ask the superadmin to add the assignment.",
    links: [
      { label: "Scorer assignments", href: "/admin/scorers" },
      { label: "Manage users", href: "/admin/users" },
      { label: "Contact support", href: "/contact" },
    ],
  },
  {
    id: "scoring-console",
    title: "How to score a cricket match",
    keywords: ["score", "scoring", "ball", "run", "runs", "striker", "non", "striker", "bowler", "over", "console", "record", "kaise"],
    answer:
      "To score a match:\n\n1. Open Admin → Scoring and select the assigned match.\n2. Set the toss winner and decision, then start the match.\n3. Select striker, non-striker and bowler.\n4. Use the ball pad for 0, 1, 2, 3, 4, 5 or 6 runs.\n5. Use WD, NB, B or LB for extras, and WICKET for a dismissal.\n6. Use Undo to reverse the last ball.\n\nThe scorer screen keeps the striker, non-striker and bowler saved, rotates strike on odd runs, and updates the public scorecard automatically.",
    links: [
      { label: "Open scoring console", href: "/admin/scoring" },
      { label: "Scorer assignments", href: "/admin/scorers" },
    ],
  },
  {
    id: "scoring-extras-wicket",
    title: "How to record extras and wickets",
    keywords: ["extra", "wide", "no", "ball", "bye", "leg", "bye", "wicket", "out", "catch", "run", "out", "fielder", "dismissal", "kaise"],
    answer:
      "Extras: tap WD, NB, B or LB, then choose the extra runs and any runs off the bat.\n\nWicket: tap WICKET, choose the dismissal type, dismissed batter and fielder where required. Caught and run-out need a fielder. Run-out does not credit the bowler with a wicket.\n\nAfter a wicket, select the new batter before recording the next ball.",
    links: [
      { label: "Open scoring console", href: "/admin/scoring" },
      { label: "Contact support", href: "/contact" },
    ],
  },
  {
    id: "scoring-innings-complete",
    title: "How to end an innings or complete a match",
    keywords: ["end", "innings", "complete", "finish", "match", "result", "winner", "target", "kaise"],
    answer:
      "Use End innings when the current innings is finished. The next innings starts automatically with the other team batting.\n\nUse Complete match after the final ball to publish the result. Select the winner or leave it blank for a tie/no result. The public Match Centre will show the result once it is saved.",
    links: [
      { label: "Open scoring console", href: "/admin/scoring" },
      { label: "Live scores", href: "/live" },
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
      { label: "Public fixtures", href: "/matches" },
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
    id: "stats-standings",
    title: "Where to see standings, stats and player profiles",
    keywords: ["stats", "statistics", "standings", "points", "table", "player", "profile", "leaderboard", "kahan"],
    answer:
      "Open the Stats page for tournament standings and player statistics. Player profiles show player details, teams and season figures. Tournament pages show the teams and current standings for that event.",
    links: [
      { label: "Stats and standings", href: "/stats" },
      { label: "Players", href: "/players" },
      { label: "Tournaments", href: "/tournaments" },
    ],
  },
  {
    id: "news-events",
    title: "Where to find news and events",
    keywords: ["news", "event", "events", "update", "announcement", "article", "kahan"],
    answer:
      "Open the News page for announcements and match stories. The Events page lists upcoming ACTICOS events and community activities.",
    links: [
      { label: "News", href: "/news" },
      { label: "Events", href: "/events" },
    ],
  },
  {
    id: "contact-support",
    title: "Contact ACTICOS support",
    keywords: ["contact", "support", "help", "problem", "issue", "email", "phone", "talk", "human", "kaise"],
    answer:
      "For account, tournament, scoring or payment-related help, use the Contact page. Share your name, email and the exact issue so the team can respond faster.",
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
