import { Team, Player } from "@/types/sports";

export const mockTeams: Team[] = [
  {
    id: "man-utd",
    name: "Manchester United",
    shortName: "MUN",
    logo: "https://logos-world.net/wp-content/uploads/2020/06/Manchester-United-Logo.png",
    country: "England",
  },
  {
    id: "man-city",
    name: "Manchester City",
    shortName: "MCI",
    logo: "https://logos-world.net/wp-content/uploads/2020/06/Manchester-City-Logo.png",
    country: "England",
  },
  {
    id: "liverpool",
    name: "Liverpool",
    shortName: "LIV",
    logo: "https://logos-world.net/wp-content/uploads/2020/06/Liverpool-Logo.png",
    country: "England",
  },
  {
    id: "arsenal",
    name: "Arsenal",
    shortName: "ARS",
    logo: "https://logos-world.net/wp-content/uploads/2020/06/Arsenal-Logo.png",
    country: "England",
  },
  {
    id: "chelsea",
    name: "Chelsea",
    shortName: "CHE",
    logo: "https://logos-world.net/wp-content/uploads/2020/06/Chelsea-Logo.png",
    country: "England",
  },
  {
    id: "tottenham",
    name: "Tottenham",
    shortName: "TOT",
    logo: "https://logos-world.net/wp-content/uploads/2020/06/Tottenham-Logo.png",
    country: "England",
  },
];

export const mockPlayers: Player[] = [
  {
    id: "haaland",
    name: "Erling Haaland",
    position: "Forward",
    number: 9,
    team: mockTeams[1], // Man City
    photo: "https://img.a.transfermarkt.technology/portrait/big/418560-1664435395.jpg",
    nationality: "Norway",
  },
  {
    id: "salah",
    name: "Mohamed Salah",
    position: "Forward",
    number: 11,
    team: mockTeams[2], // Liverpool
    photo: "https://img.a.transfermarkt.technology/portrait/big/148455-1667830930.jpg",
    nationality: "Egypt",
  },
  {
    id: "kane",
    name: "Harry Kane",
    position: "Forward",
    number: 10,
    team: mockTeams[5], // Tottenham
    photo: "https://img.a.transfermarkt.technology/portrait/big/132098-1664435618.jpg",
    nationality: "England",
  },
  {
    id: "saka",
    name: "Bukayo Saka",
    position: "Winger",
    number: 7,
    team: mockTeams[3], // Arsenal
    photo: "https://img.a.transfermarkt.technology/portrait/big/433177-1664435619.jpg",
    nationality: "England",
  },
];