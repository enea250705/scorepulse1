import React from "react";
import { ScrollView, TouchableOpacity, Text, StyleSheet } from "react-native";
import { Sport } from "@/types/sports";

interface SportFilterProps {
  selectedSport: Sport;
  onSportChange: (sport: Sport) => void;
}

const sports: { key: Sport; label: string; emoji: string }[] = [
  { key: "all", label: "All", emoji: "🏆" },
  { key: "football", label: "Football", emoji: "⚽" },
  { key: "basketball", label: "Basketball", emoji: "🏀" },
  { key: "tennis", label: "Tennis", emoji: "🎾" },
  { key: "hockey", label: "Hockey", emoji: "🏒" },
];

export function SportFilter({ selectedSport, onSportChange }: SportFilterProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
      style={styles.scrollView}
    >
      {sports.map((sport) => {
        const isSelected = selectedSport === sport.key;
        return (
          <TouchableOpacity
            key={sport.key}
            onPress={() => onSportChange(sport.key)}
            style={[
              styles.sportChip,
              isSelected && styles.selectedChip,
            ]}
            activeOpacity={0.7}
          >
            <Text style={styles.emoji}>
              {sport.emoji}
            </Text>
            <Text style={[
              styles.label,
              isSelected && styles.selectedLabel,
            ]}>
              {sport.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    backgroundColor: "#000",
  },
  container: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  sportChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1a1a",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#333",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  selectedChip: {
    backgroundColor: "#00ff88",
    borderColor: "#00ff88",
    shadowColor: "#00ff88",
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  emoji: {
    fontSize: 18,
  },
  label: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
    marginLeft: 8,
    letterSpacing: -0.2,
  },
  selectedLabel: {
    color: "#000",
    fontWeight: "700",
  },
});