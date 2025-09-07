import { Tabs } from "expo-router";
import React from "react";
import { View, Text, Platform } from "react-native";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#00DC82",
        tabBarInactiveTintColor: "#8B8B8B",
        tabBarStyle: {
          backgroundColor: "#1C1C1C",
          borderTopWidth: 0,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "600",
          marginTop: 2,
        },
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "MATCHES",
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: "center" }}>
              <View style={{
                width: 24,
                height: 24,
                borderRadius: 4,
                backgroundColor: focused ? color : "transparent",
                borderWidth: 2,
                borderColor: color,
                alignItems: "center",
                justifyContent: "center"
              }}>
                <View style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: focused ? "#1C1C1C" : color
                }} />
              </View>
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="fixtures"
        options={{
          title: "SCORES",
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: "center" }}>
              <View style={{
                width: 24,
                height: 24,
                alignItems: "center",
                justifyContent: "center"
              }}>
                <Text style={{
                  color,
                  fontSize: focused ? 18 : 16,
                  fontWeight: "bold"
                }}>S</Text>
              </View>
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: "FAVORITES",
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: "center" }}>
              <View style={{
                width: 24,
                height: 24,
                alignItems: "center",
                justifyContent: "center"
              }}>
                <Text style={{
                  color,
                  fontSize: focused ? 20 : 18,
                  fontWeight: "normal"
                }}>★</Text>
              </View>
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="standings"
        options={{
          title: "LEAGUES",
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: "center" }}>
              <View style={{
                width: 24,
                height: 24,
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row",
                gap: 2
              }}>
                <View style={{
                  width: 3,
                  height: focused ? 16 : 12,
                  backgroundColor: color
                }} />
                <View style={{
                  width: 3,
                  height: focused ? 12 : 8,
                  backgroundColor: color
                }} />
                <View style={{
                  width: 3,
                  height: focused ? 8 : 4,
                  backgroundColor: color
                }} />
              </View>
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          title: "NEWS",
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: "center" }}>
              <View style={{
                width: 24,
                height: 24,
                alignItems: "center",
                justifyContent: "center"
              }}>
                <View style={{
                  width: 20,
                  height: 20,
                  borderRadius: 10,
                  borderWidth: 2,
                  borderColor: color,
                  backgroundColor: focused ? color : "transparent",
                  alignItems: "center",
                  justifyContent: "center"
                }}>
                  {focused && (
                    <View style={{
                      width: 6,
                      height: 6,
                      borderRadius: 3,
                      backgroundColor: "#1C1C1C"
                    }} />
                  )}
                </View>
              </View>
            </View>
          ),
        }}
      />
    </Tabs>
  );
}