export const EDITORIAL_PHOTOS = {
  heroStadium: "/images/editorial/hero_cricket_stadium_1796474531421.jpg",
  tournamentPlanning: "/images/editorial/pillar_tournament_planning_1796474532138.jpg",
  corporateCricket: "/images/editorial/pillar_corporate_cricket_1796474532385.jpg",
  venueOperations: "/images/editorial/pillar_venue_operations_1796474532030.jpg",
  awardsCeremony: "/images/editorial/pillar_awards_ceremony_1796474533700.jpg",
  overseasTour: "/images/editorial/feature_overseas_tour_1796474534607.jpg",
} as const;

export const tournamentStickers: Record<string, string> = {
  "icl": "/images/tournaments/stickers/InterCorporateLegue.png",
  "icl-express": "/images/tournaments/stickers/theCorporateLegueXpress.png",
  "scl": "/images/tournaments/stickers/SocietyChamptionsLeague.png",
  "tcl": "/images/tournaments/stickers/thechampionslegue.png",
  "tcl-xpress": "/images/tournaments/stickers/thechampionsLegueExpress.png",
  "tdl": "/images/tournaments/stickers/ThedadsLeague.png",
  "tml": "/images/tournaments/stickers/theMorningLeague.png",
  "tnl": "/images/tournaments/stickers/theNightLeague.png",
};

const stickerMatchers: { test: (text: string) => boolean; sticker: string }[] = [
  { test: (t) => t.includes("morning") || t.includes("tml"), sticker: tournamentStickers["tml"] },
  { test: (t) => t.includes("night") || t.includes("tnl"), sticker: tournamentStickers["tnl"] },
  { test: (t) => t.includes("dads") || t.includes("dad") || t.includes("tdl"), sticker: tournamentStickers["tdl"] },
  { test: (t) => t.includes("society") || t.includes("scl"), sticker: tournamentStickers["scl"] },
  {
    test: (t) => (t.includes("corporate") || t.includes("icl")) && (t.includes("express") || t.includes("xpress")),
    sticker: tournamentStickers["icl-express"],
  },
  { test: (t) => t.includes("corporate") || t.includes("icl"), sticker: tournamentStickers["icl"] },
  {
    test: (t) => (t.includes("champions") || t.includes("tcl")) && (t.includes("express") || t.includes("xpress")),
    sticker: tournamentStickers["tcl-xpress"],
  },
  { test: (t) => t.includes("champions") || t.includes("tcl"), sticker: tournamentStickers["tcl"] },
];

export function tournamentSticker(slug: string, name?: string): string | null {
  const normalizedSlug = slug.trim().toLowerCase();
  if (tournamentStickers[normalizedSlug]) {
    return tournamentStickers[normalizedSlug];
  }
  const haystack = `${normalizedSlug} ${(name ?? "").toLowerCase()}`;
  return stickerMatchers.find((entry) => entry.test(haystack))?.sticker ?? null;
}

export const tournamentImages: Record<string, string> = {
  "icl": EDITORIAL_PHOTOS.corporateCricket,
  "icl-express": EDITORIAL_PHOTOS.corporateCricket,
  "scl": EDITORIAL_PHOTOS.venueOperations,
  "tcl": EDITORIAL_PHOTOS.awardsCeremony,
  "tcl-xpress": EDITORIAL_PHOTOS.heroStadium,
  "tdl": EDITORIAL_PHOTOS.tournamentPlanning,
  "tml": EDITORIAL_PHOTOS.overseasTour,
  "tnl": EDITORIAL_PHOTOS.heroStadium,
  "summer-cup-2025": EDITORIAL_PHOTOS.tournamentPlanning,
  "champions-league": EDITORIAL_PHOTOS.awardsCeremony,
  "corporate-premier-league": EDITORIAL_PHOTOS.corporateCricket,
};

export const DEFAULT_TOURNAMENT_IMAGE = EDITORIAL_PHOTOS.tournamentPlanning;

const keywordImages: { test: (text: string) => boolean; image: string }[] = [
  { test: (t) => t.includes("morning") || t.includes("tml"), image: EDITORIAL_PHOTOS.overseasTour },
  { test: (t) => t.includes("night") || t.includes("tnl"), image: EDITORIAL_PHOTOS.heroStadium },
  { test: (t) => t.includes("dads") || t.includes("dad") || t.includes("tdl"), image: EDITORIAL_PHOTOS.tournamentPlanning },
  { test: (t) => t.includes("society") || t.includes("scl"), image: EDITORIAL_PHOTOS.venueOperations },
  { test: (t) => t.includes("corporate") || t.includes("icl"), image: EDITORIAL_PHOTOS.corporateCricket },
  { test: (t) => t.includes("champions") || t.includes("tcl"), image: EDITORIAL_PHOTOS.awardsCeremony },
  { test: (t) => t.includes("summer"), image: EDITORIAL_PHOTOS.tournamentPlanning },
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
  EDITORIAL_PHOTOS.heroStadium,
  EDITORIAL_PHOTOS.tournamentPlanning,
  EDITORIAL_PHOTOS.corporateCricket,
  EDITORIAL_PHOTOS.venueOperations,
  EDITORIAL_PHOTOS.awardsCeremony,
  EDITORIAL_PHOTOS.overseasTour,
];

export function editorialCricketImage(index = 0): string {
  return editorialCricketImages[Math.abs(index) % editorialCricketImages.length];
}
