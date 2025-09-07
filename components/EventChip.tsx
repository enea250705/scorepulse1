import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MatchEvent } from "@/types/sports";

interface EventChipProps {
  event: MatchEvent;
}

export function EventChip({ event }: EventChipProps) {
  const getEventIcon = () => {
    switch (event.type) {
      case "goal":
        return "⚽";
      case "yellow_card":
        return "🟨";
      case "red_card":
        return "🟥";
      case "substitution":
        return "🔄";
      case "var":
        return "📺";
      case "penalty":
        return "🥅";
      default:
        return "⚪";
    }
  };

  const getEventColor = () => {
    switch (event.type) {
      case "goal":
        return "#00ff88";
      case "yellow_card":
        return "#ffeb3b";
      case "red_card":
        return "#f44336";
      case "substitution":
        return "#2196f3";
      case "var":
        return "#9c27b0";
      case "penalty":
        return "#ff9800";
      default:
        return "#666";
    }
  };

  const eventColor = getEventColor();
  
  return (
    <View style={[
      styles.container,
      { borderColor: eventColor }
    ]}>
      <View style={[
        styles.iconContainer,
        { backgroundColor: eventColor }
      ]}>
        <Text style={styles.icon}>
          {getEventIcon()}
        </Text>
      </View>
      <Text style={styles.minute}>
        {event.minute}&apos;
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1a1a",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  iconContainer: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 6,
  },
  icon: {
    fontSize: 10,
  },
  minute: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
});