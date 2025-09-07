import { useQuery } from "@tanstack/react-query";
import { TopScorer } from "@/types/sports";
import { mockTopScorers } from "@/mocks/standings";

export function useTopScorers(leagueId: string) {
  return useQuery({
    queryKey: ["top-scorers", leagueId],
    queryFn: async (): Promise<TopScorer[]> => {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      return mockTopScorers;
    },
  });
}