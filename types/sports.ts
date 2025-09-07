export type Sport = "football" | "basketball" | "tennis" | "hockey" | "all";

export interface Team {
  id: string;
  name: string;
  shortName: string;
  logo: string;
  country: string;
}

export interface Player {
  id: string;
  name: string;
  position: string;
  number: number;
  team: Team;
  photo: string;
  nationality: string;
}

export interface League {
  id: string;
  name: string;
  country: string;
  logo: string;
  season: string;
}

export interface Match {
  id: string;
  homeTeam: Team;
  awayTeam: Team;
  homeScore: number;
  awayScore: number;
  status: "scheduled" | "live" | "finished" | "postponed";
  minute?: number;
  date: string;
  time: string;
  league: League;
  events: MatchEvent[];
  stats: MatchStat[];
}

export interface MatchEvent {
  id: string;
  type: "goal" | "yellow_card" | "red_card" | "substitution" | "var" | "penalty";
  minute: number;
  player: string;
  team: "home" | "away";
  description: string;
  intensity: number; // For pulse graph
}

export interface MatchStat {
  name: string;
  home: string | number;
  away: string | number;
}

export interface StandingTeam {
  position: number;
  team: Team;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  form: string[];
}

export interface TopScorer {
  player: Player;
  team: Team;
  goals: number;
  assists: number;
  matches: number;
}