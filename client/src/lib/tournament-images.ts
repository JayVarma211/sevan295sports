export const tournamentImages: Record<string, string> = {
  "icl": "/images/tournaments/corporatetournaments/InterCorporateLegue.jpeg",
  "icl-express": "/images/tournaments/corporatetournaments/theCorporateLegueXpress.jpeg",
  "scl": "/images/tournaments/opentournaments/SocietyChamptionsLeague.jpeg",
  "tcl": "/images/tournaments/opentournaments/thechampionslegue.jpeg",
  "tcl-xpress": "/images/tournaments/opentournaments/thechampionsLegueExpress.jpeg",
  "tdl": "/images/tournaments/opentournaments/ThedadsLeague.jpeg",
  "tml": "/images/tournaments/opentournaments/theMorningLeague.jpeg",
  "tnl": "/images/tournaments/opentournaments/theNightLeague.jpeg",
  "summer-cup-2025": "/images/tournaments/summer-cup.png",
  "champions-league": "/images/tournaments/champions-league.png",
  "corporate-premier-league": "/images/tournaments/corporate-premier.png",
};

export const DEFAULT_TOURNAMENT_IMAGE = "/images/tournaments/opentournaments/thechampionslegue.jpeg";

const keywordImages: { test: (text: string) => boolean; image: string }[] = [
  { test: (t) => t.includes("morning") || t.includes("tml"), image: tournamentImages["tml"] },
  { test: (t) => t.includes("night") || t.includes("tnl"), image: tournamentImages["tnl"] },
  { test: (t) => t.includes("dads") || t.includes("dad") || t.includes("tdl"), image: tournamentImages["tdl"] },
  { test: (t) => t.includes("society") || t.includes("scl"), image: tournamentImages["scl"] },
  { test: (t) => (t.includes("corporate") || t.includes("icl")) && (t.includes("xpress") || t.includes("express")), image: tournamentImages["icl-express"] },
  { test: (t) => t.includes("corporate") || t.includes("icl"), image: tournamentImages["icl"] },
  { test: (t) => (t.includes("champions") || t.includes("tcl")) && (t.includes("xpress") || t.includes("express")), image: tournamentImages["tcl-xpress"] },
  { test: (t) => t.includes("champions") || t.includes("tcl"), image: tournamentImages["tcl"] },
  { test: (t) => t.includes("summer"), image: tournamentImages["summer-cup-2025"] },
];

export function tournamentImage(slug: string, name?: string): string {
  const normalizedSlug = slug.trim().toLowerCase();
  if (tournamentImages[normalizedSlug]) {
    return tournamentImages[normalizedSlug];
  }
  const haystack = `${normalizedSlug} ${(name ?? "").toLowerCase()}`;
  const matched = keywordImages.find((entry) => entry.test(haystack));
  return matched?.image ?? DEFAULT_TOURNAMENT_IMAGE;
}

const editorialCricketImages = [
  "/images/tournaments/opentournaments/theNightLeague.jpeg",
  "/images/tournaments/corporatetournaments/InterCorporateLegue.jpeg",
  "/images/tournaments/opentournaments/thechampionslegue.jpeg",
  "/images/tournaments/opentournaments/theMorningLeague.jpeg",
  "/images/tournaments/opentournaments/SocietyChamptionsLeague.jpeg",
];

export function editorialCricketImage(index = 0): string {
  return editorialCricketImages[Math.abs(index) % editorialCricketImages.length];
}
