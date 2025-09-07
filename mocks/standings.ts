import { StandingTeam, TopScorer } from "@/types/sports";
import { mockTeams, mockPlayers } from "./teams";

export const mockStandings: StandingTeam[] = [
  {
    position: 1,
    team: mockTeams[1], // Man City
    played: 20,
    won: 15,
    drawn: 3,
    lost: 2,
    goalsFor: 45,
    goalsAgainst: 18,
    goalDifference: 27,
    points: 48,
    form: ["W", "W", "D", "W", "W"],
  },
  {
    position: 2,
    team: mockTeams[2], // Liverpool
    played: 20,
    won: 14,
    drawn: 4,
    lost: 2,
    goalsFor: 42,
    goalsAgainst: 20,
    goalDifference: 22,
    points: 46,
    form: ["W", "W", "W", "D", "W"],
  },
  {
    position: 3,
    team: mockTeams[3], // Arsenal
    played: 20,
    won: 13,
    drawn: 5,
    lost: 2,
    goalsFor: 38,
    goalsAgainst: 22,
    goalDifference: 16,
    points: 44,
    form: ["D", "W", "W", "L", "W"],
  },
  {
    position: 4,
    team: mockTeams[0], // Man Utd
    played: 20,
    won: 11,
    drawn: 6,
    lost: 3,
    goalsFor: 35,
    goalsAgainst: 25,
    goalDifference: 10,
    points: 39,
    form: ["W", "D", "W", "W", "L"],
  },
  {
    position: 5,
    team: mockTeams[4], // Chelsea
    played: 20,
    won: 10,
    drawn: 7,
    lost: 3,
    goalsFor: 32,
    goalsAgainst: 24,
    goalDifference: 8,
    points: 37,
    form: ["D", "W", "D", "W", "D"],
  },
  {
    position: 6,
    team: mockTeams[5], // Tottenham
    played: 20,
    won: 9,
    drawn: 8,
    lost: 3,
    goalsFor: 30,
    goalsAgainst: 26,
    goalDifference: 4,
    points: 35,
    form: ["L", "D", "W", "D", "W"],
  },
];

export const mockTopScorers: TopScorer[] = [
  {
    player: mockPlayers[0], // Haaland
    team: mockTeams[1], // Man City
    goals: 18,
    assists: 5,
    matches: 19,
  },
  {
    player: mockPlayers[1], // Salah
    team: mockTeams[2], // Liverpool
    goals: 15,
    assists: 8,
    matches: 20,
  },
  {
    player: mockPlayers[2], // Kane
    team: mockTeams[5], // Tottenham
    goals: 13,
    assists: 4,
    matches: 18,
  },
  {
    player: mockPlayers[3], // Saka
    team: mockTeams[3], // Arsenal
    goals: 11,
    assists: 9,
    matches: 20,
  },
];