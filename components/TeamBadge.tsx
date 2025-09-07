import React from "react";
import { View, Text, Image } from "react-native";
import { Team } from "@/types/sports";

interface TeamBadgeProps {
  team: Team;
  size: number;
  showName?: boolean;
}

export function TeamBadge({ team, size, showName = false }: TeamBadgeProps) {
  return (
    <View style={{ alignItems: "center" }}>
      <View style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: "#2a2a2a",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}>
        {team.logo ? (
          <Image
            source={{ uri: team.logo }}
            style={{ width: size * 0.8, height: size * 0.8 }}
            resizeMode="contain"
          />
        ) : (
          <Text style={{
            color: "#fff",
            fontSize: size * 0.3,
            fontWeight: "bold",
          }}>
            {team.shortName.substring(0, 3).toUpperCase()}
          </Text>
        )}
      </View>
      
      {showName && (
        <Text style={{
          color: "#fff",
          fontSize: 12,
          marginTop: 4,
          textAlign: "center",
          maxWidth: size + 20,
        }} numberOfLines={2}>
          {team.name}
        </Text>
      )}
    </View>
  );
}