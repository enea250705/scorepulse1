import { useQuery } from "@tanstack/react-query";
import { Match } from "@/types/sports";
import { mockMatches } from "@/mocks/matches";
import { useFavorites } from "@/stores/favoritesStore";

export function useFavoriteMatches() {
  const { favoriteTeams } = useFavorites();
  
  return useQuery({
    queryKey: ["favorite-matches", favoriteTeams],
    queryFn: async (): Promise<Match[]> => {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      return mockMatches.filter(match => 
        favoriteTeams.includes(match.homeTeam.id) || 
        favoriteTeams.includes(match.awayTeam.id)
      );
    },
    enabled: favoriteTeams.length > 0,
  });
}