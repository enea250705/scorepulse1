import React from "react";
import { View, Text } from "react-native";
import { WifiOff } from "lucide-react-native";

export function OfflineBanner() {
  return (
    <View style={{
      backgroundColor: "#ff6b35",
      paddingHorizontal: 16,
      paddingVertical: 8,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
    }}>
      <WifiOff color="#fff" size={16} />
      <Text style={{
        color: "#fff",
        fontSize: 14,
        fontWeight: "600",
        marginLeft: 8,
      }}>
        You&apos;re offline. Data will sync when reconnected.
      </Text>
    </View>
  );
}