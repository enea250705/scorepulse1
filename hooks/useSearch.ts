import { useQuery } from "@tanstack/react-query";
import { mockTeams, mockPlayers } from "@/mocks/teams";
import { mockMatches } from "@/mocks/matches";

type SearchResult = {
  id: string;
  type: "team" | "player" | "match" | "league";
  name?: string;
  league?: string;
  team?: string;
  position?: string;
  homeTeam?: any;
  awayTeam?: any;
  logo?: string;
  photo?: string;
};

export function useSearch(query: string) {
  return useQuery({
    queryKey: ["search", query],
    queryFn: async (): Promise<SearchResult[]> => {
      if (!query || query.length < 2) return [];
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 200));
      
      const results: SearchResult[] = [];
      const lowerQuery = query.toLowerCase();
      
      // Search teams
      mockTeams.forEach(team => {
        if (team.name.toLowerCase().includes(lowerQuery) || 
            team.shortName.toLowerCase().includes(lowerQuery)) {
          results.push({
            id: team.id,
            type: "team",
            name: team.name,
            league: "Premier League",
            logo: team.logo,
          });
        }
      });
      
      // Search players
      mockPlayers.forEach(player => {
        if (player.name.toLowerCase().includes(lowerQuery)) {
          results.push({
            id: player.id,
            type: "player",
            name: player.name,
            team: player.team.name,
            position: player.position,
            photo: player.photo,
          });
        }
      });
      
      // Search matches
      mockMatches.forEach(match => {
        const matchString = `${match.homeTeam.name} ${match.awayTeam.name}`.toLowerCase();
        if (matchString.includes(lowerQuery)) {
          results.push({
            id: match.id,
            type: "match",
            homeTeam: match.homeTeam,
            awayTeam: match.awayTeam,
            league: match.league.name,
          });
        }
      });
      
      return results.slice(0, 20); // Limit results
    },
    enabled: query.length >= 2,
  });
}