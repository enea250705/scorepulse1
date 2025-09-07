import { useQuery } from "@tanstack/react-query";
import { StandingTeam } from "@/types/sports";
import { mockStandings } from "@/mocks/standings";

export function useStandings(leagueId: string) {
  return useQuery({
    queryKey: ["standings", leagueId],
    queryFn: async (): Promise<StandingTeam[]> => {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      return mockStandings;
    },
  });
}