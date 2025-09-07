import { Match, League } from "@/types/sports";
import { mockTeams } from "./teams";

const premierLeague: League = {
  id: "premier-league",
  name: "Premier League",
  country: "England",
  logo: "https://logos-world.net/wp-content/uploads/2020/06/Premier-League-Logo.png",
  season: "2024/25",
};

export const mockMatches: Match[] = [
  {
    id: "match-1",
    homeTeam: mockTeams[0], // Man Utd
    awayTeam: mockTeams[1], // Man City
    homeScore: 2,
    awayScore: 1,
    status: "live",
    minute: 67,
    date: "2024-01-15",
    time: "16:30",
    league: premierLeague,
    events: [
      {
        id: "event-1",
        type: "goal",
        minute: 23,
        player: "Marcus Rashford",
        team: "home",
        description: "Marcus Rashford scores for Manchester United",
        intensity: 3,
      },
      {
        id: "event-2",
        type: "goal",
        minute: 45,
        player: "Erling Haaland",
        team: "away",
        description: "Erling Haaland equalizes for Manchester City",
        intensity: 3,
      },
      {
        id: "event-3",
        type: "yellow_card",
        minute: 52,
        player: "Casemiro",
        team: "home",
        description: "Casemiro receives a yellow card",
        intensity: 1,
      },
      {
        id: "event-4",
        type: "goal",
        minute: 61,
        player: "Bruno Fernandes",
        team: "home",
        description: "Bruno Fernandes gives Manchester United the lead",
        intensity: 3,
      },
    ],
    stats: [
      { name: "Possession", home: "45%", away: "55%" },
      { name: "Shots", home: 8, away: 12 },
      { name: "Shots on Target", home: 4, away: 6 },
      { name: "Corners", home: 3, away: 7 },
      { name: "Fouls", home: 12, away: 8 },
      { name: "Yellow Cards", home: 2, away: 1 },
    ],
  },
  {
    id: "match-2",
    homeTeam: mockTeams[2], // Liverpool
    awayTeam: mockTeams[3], // Arsenal
    homeScore: 3,
    awayScore: 2,
    status: "finished",
    date: "2024-01-15",
    time: "14:00",
    league: premierLeague,
    events: [
      {
        id: "event-5",
        type: "goal",
        minute: 12,
        player: "Mohamed Salah",
        team: "home",
        description: "Mohamed Salah opens the scoring",
        intensity: 3,
      },
      {
        id: "event-6",
        type: "goal",
        minute: 28,
        player: "Bukayo Saka",
        team: "away",
        description: "Bukayo Saka equalizes for Arsenal",
        intensity: 3,
      },
    ],
    stats: [
      { name: "Possession", home: "52%", away: "48%" },
      { name: "Shots", home: 15, away: 11 },
      { name: "Shots on Target", home: 7, away: 5 },
    ],
  },
  {
    id: "match-3",
    homeTeam: mockTeams[4], // Chelsea
    awayTeam: mockTeams[5], // Tottenham
    homeScore: 0,
    awayScore: 0,
    status: "scheduled",
    date: "2024-01-16",
    time: "17:30",
    league: premierLeague,
    events: [],
    stats: [],
  },
];

export const mockFixtures: Match[] = [
  ...mockMatches.filter(m => m.status === "scheduled"),
  {
    id: "fixture-1",
    homeTeam: mockTeams[0],
    awayTeam: mockTeams[2],
    homeScore: 0,
    awayScore: 0,
    status: "scheduled",
    date: "2024-01-17",
    time: "20:00",
    league: premierLeague,
    events: [],
    stats: [],
  },
  {
    id: "fixture-2",
    homeTeam: mockTeams[1],
    awayTeam: mockTeams[3],
    homeScore: 0,
    awayScore: 0,
    status: "scheduled",
    date: "2024-01-18",
    time: "19:45",
    league: premierLeague,
    events: [],
    stats: [],
  },
];