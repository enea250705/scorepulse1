import React from "react";
import { View, Text, Image } from "react-native";
import { Player } from "@/types/sports";

interface PlayerAvatarProps {
  player: Player;
  size: number;
  showName?: boolean;
}

export function PlayerAvatar({ player, size, showName = false }: PlayerAvatarProps) {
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
        {player.photo ? (
          <Image
            source={{ uri: player.photo }}
            style={{ width: size, height: size }}
            resizeMode="cover"
          />
        ) : (
          <Text style={{
            color: "#fff",
            fontSize: size * 0.3,
            fontWeight: "bold",
          }}>
            {player.name.split(" ").map(n => n[0]).join("").substring(0, 2)}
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
          {player.name}
        </Text>
      )}
    </View>
  );
}