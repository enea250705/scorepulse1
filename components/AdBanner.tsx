import React from "react";
import { Text, TouchableOpacity } from "react-native";

export function AdBanner() {
  return (
    <TouchableOpacity
      style={{
        backgroundColor: "#2a2a2a",
        marginHorizontal: 16,
        marginVertical: 8,
        borderRadius: 8,
        padding: 16,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#444",
      }}
      onPress={() => {
        // Handle ad click
      }}
    >
      <Text style={{
        color: "#666",
        fontSize: 12,
        fontWeight: "600",
        marginBottom: 4,
      }}>
        ADVERTISEMENT
      </Text>
      
      <Text style={{
        color: "#fff",
        fontSize: 16,
        fontWeight: "bold",
        textAlign: "center",
      }}>
        Your Ad Here
      </Text>
      
      <Text style={{
        color: "#666",
        fontSize: 14,
        textAlign: "center",
        marginTop: 4,
      }}>
        Tap to learn more
      </Text>
    </TouchableOpacity>
  );
}