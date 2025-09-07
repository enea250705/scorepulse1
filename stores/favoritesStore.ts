import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Team, Player } from "@/types/sports";
import { mockTeams, mockPlayers } from "@/mocks/teams";

interface FavoritesState {
  favoriteTeams: string[];
  favoritePlayers: string[];
  teams: Team[];
  players: Player[];
  toggleFavoriteTeam: (teamId: string) => void;
  toggleFavoritePlayer: (playerId: string) => void;
}

export const useFavorites = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favoriteTeams: [],
      favoritePlayers: [],
      teams: mockTeams,
      players: mockPlayers,
      
      toggleFavoriteTeam: (teamId: string) => {
        set((state) => ({
          favoriteTeams: state.favoriteTeams.includes(teamId)
            ? state.favoriteTeams.filter(id => id !== teamId)
            : [...state.favoriteTeams, teamId]
        }));
      },
      
      toggleFavoritePlayer: (playerId: string) => {
        set((state) => ({
          favoritePlayers: state.favoritePlayers.includes(playerId)
            ? state.favoritePlayers.filter(id => id !== playerId)
            : [...state.favoritePlayers, playerId]
        }));
      },
    }),
    {
      name: "favorites-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        favoriteTeams: state.favoriteTeams,
        favoritePlayers: state.favoritePlayers,
      }),
    }
  )
);