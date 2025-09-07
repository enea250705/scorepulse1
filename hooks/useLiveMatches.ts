import { useQuery } from "@tanstack/react-query";
import { Sport, Match } from "@/types/sports";
import { mockMatches } from "@/mocks/matches";

export function useLiveMatches(sport: Sport) {
  return useQuery({
    queryKey: ["live-matches", sport],
    queryFn: async (): Promise<Match[]> => {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Filter by sport if not "all"
      let filteredMatches = mockMatches;
      if (sport !== "all") {
        // For now, all mock data is football
        filteredMatches = sport === "football" ? mockMatches : [];
      }
      
      // Return only live and finished matches for home screen
      return filteredMatches.filter(match => 
        match.status === "live" || match.status === "finished"
      );
    },
    refetchInterval: 30000, // Refetch every 30 seconds for live data
  });
}