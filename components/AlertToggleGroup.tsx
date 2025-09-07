import React from "react";
import { View, Text, Switch } from "react-native";

interface AlertToggle {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
}

interface AlertToggleGroupProps {
  alerts: AlertToggle[];
  onToggle: (id: string, enabled: boolean) => void;
}

export function AlertToggleGroup({ alerts, onToggle }: AlertToggleGroupProps) {
  return (
    <View>
      {alerts.map((alert, index) => (
        <View
          key={alert.id}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingVertical: 12,
            borderBottomWidth: index < alerts.length - 1 ? 1 : 0,
            borderBottomColor: "#333",
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{
              color: "#fff",
              fontSize: 16,
              fontWeight: "600",
            }}>
              {alert.label}
            </Text>
            <Text style={{
              color: "#666",
              fontSize: 14,
              marginTop: 2,
            }}>
              {alert.description}
            </Text>
          </View>
          
          <Switch
            value={alert.enabled}
            onValueChange={(value) => onToggle(alert.id, value)}
            trackColor={{ false: "#333", true: "#00ff88" }}
            thumbColor="#fff"
          />
        </View>
      ))}
    </View>
  );
}