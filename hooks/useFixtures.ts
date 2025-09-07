import { useQuery } from "@tanstack/react-query";
import { Sport, Match } from "@/types/sports";
import { mockFixtures } from "@/mocks/matches";

export function useFixtures(sport: Sport, date: Date) {
  return useQuery({
    queryKey: ["fixtures", sport, date.toDateString()],
    queryFn: async (): Promise<Match[]> => {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Filter by sport if not "all"
      let filteredFixtures = mockFixtures;
      if (sport !== "all") {
        filteredFixtures = sport === "football" ? mockFixtures : [];
      }
      
      // Filter by date (for demo, return all fixtures)
      return filteredFixtures;
    },
  });
}