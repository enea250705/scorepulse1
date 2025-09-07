import { useQuery } from "@tanstack/react-query";
import { Match } from "@/types/sports";
import { mockMatches } from "@/mocks/matches";

export function useMatchDetails(matchId: string) {
  return useQuery({
    queryKey: ["match-details", matchId],
    queryFn: async (): Promise<Match | null> => {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const match = mockMatches.find(m => m.id === matchId);
      return match || null;
    },
  });
}