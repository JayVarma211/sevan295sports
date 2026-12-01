export const tournamentImages: Record<string, string> = {
  "summer-cup-2025": "/images/tournaments/summer-cup.png",
  "champions-league": "/images/tournaments/champions-league.png",
  "corporate-premier-league": "/images/tournaments/corporate-premier.png",
};

export function tournamentImage(slug: string): string | undefined {
  return tournamentImages[slug];
}
