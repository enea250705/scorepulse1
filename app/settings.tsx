import React from "react";
import { View, Text, TouchableOpacity, ScrollView, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { ArrowLeft, Globe, Bell, Info, HelpCircle } from "lucide-react-native";
import { useTranslation } from "react-i18next";

export default function SettingsScreen() {
  const { i18n } = useTranslation();

  const changeLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#0a0a0a" }}>
      {/* Header */}
      <View style={{ 
        flexDirection: "row", 
        alignItems: "center", 
        paddingHorizontal: 16, 
        paddingVertical: 12,
        backgroundColor: "#1a1a1a",
        borderBottomWidth: 1,
        borderBottomColor: "#333"
      }}>
        <TouchableOpacity onPress={() => router.back()}>
          <ArrowLeft color="#fff" size={24} />
        </TouchableOpacity>
        
        <Text style={{ 
          color: "#fff", 
          fontSize: 20, 
          fontWeight: "bold", 
          marginLeft: 16 
        }}>
          Settings
        </Text>
      </View>

      <ScrollView style={{ flex: 1 }}>
        {/* Language */}
        <View style={{ 
          backgroundColor: "#1a1a1a", 
          marginTop: 16, 
          marginHorizontal: 16, 
          borderRadius: 12, 
          padding: 16 
        }}>
          <View style={{ 
            flexDirection: "row", 
            alignItems: "center", 
            marginBottom: 16 
          }}>
            <Globe color="#00ff88" size={20} />
            <Text style={{ 
              color: "#fff", 
              fontSize: 18, 
              fontWeight: "bold", 
              marginLeft: 8 
            }}>
              Language
            </Text>
          </View>

          <View style={{ flexDirection: "row", gap: 12 }}>
            <TouchableOpacity
              onPress={() => changeLanguage("en")}
              style={{ 
                flex: 1,
                backgroundColor: i18n.language === "en" ? "#00ff88" : "#2a2a2a",
                paddingVertical: 12,
                paddingHorizontal: 16,
                borderRadius: 8,
                alignItems: "center"
              }}
            >
              <Text style={{ 
                color: i18n.language === "en" ? "#000" : "#fff", 
                fontSize: 16, 
                fontWeight: "600" 
              }}>
                English
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={() => changeLanguage("it")}
              style={{ 
                flex: 1,
                backgroundColor: i18n.language === "it" ? "#00ff88" : "#2a2a2a",
                paddingVertical: 12,
                paddingHorizontal: 16,
                borderRadius: 8,
                alignItems: "center"
              }}
            >
              <Text style={{ 
                color: i18n.language === "it" ? "#000" : "#fff", 
                fontSize: 16, 
                fontWeight: "600" 
              }}>
                Italiano
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Notifications */}
        <View style={{ 
          backgroundColor: "#1a1a1a", 
          marginTop: 16, 
          marginHorizontal: 16, 
          borderRadius: 12, 
          padding: 16 
        }}>
          <View style={{ 
            flexDirection: "row", 
            alignItems: "center", 
            marginBottom: 16 
          }}>
            <Bell color="#00ff88" size={20} />
            <Text style={{ 
              color: "#fff", 
              fontSize: 18, 
              fontWeight: "bold", 
              marginLeft: 8 
            }}>
              Notifications
            </Text>
          </View>

          <View style={{ 
            flexDirection: "row", 
            alignItems: "center", 
            justifyContent: "space-between",
            marginBottom: 12
          }}>
            <Text style={{ color: "#fff", fontSize: 16 }}>
              Push Notifications
            </Text>
            <Switch
              value={true}
              trackColor={{ false: "#333", true: "#00ff88" }}
              thumbColor="#fff"
            />
          </View>

          <View style={{ 
            flexDirection: "row", 
            alignItems: "center", 
            justifyContent: "space-between"
          }}>
            <Text style={{ color: "#fff", fontSize: 16 }}>
              Sound
            </Text>
            <Switch
              value={true}
              trackColor={{ false: "#333", true: "#00ff88" }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* About */}
        <View style={{ 
          backgroundColor: "#1a1a1a", 
          marginTop: 16, 
          marginHorizontal: 16, 
          marginBottom: 32,
          borderRadius: 12, 
          padding: 16 
        }}>
          <TouchableOpacity style={{ 
            flexDirection: "row", 
            alignItems: "center", 
            paddingVertical: 12 
          }}>
            <Info color="#666" size={20} />
            <Text style={{ 
              color: "#fff", 
              fontSize: 16, 
              marginLeft: 12 
            }}>
              About ScorePulse
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={{ 
            flexDirection: "row", 
            alignItems: "center", 
            paddingVertical: 12 
          }}>
            <HelpCircle color="#666" size={20} />
            <Text style={{ 
              color: "#fff", 
              fontSize: 16, 
              marginLeft: 12 
            }}>
              Help & Support
            </Text>
          </TouchableOpacity>

          <View style={{ 
            paddingVertical: 12,
            borderTopWidth: 1,
            borderTopColor: "#333",
            marginTop: 12
          }}>
            <Text style={{ color: "#666", fontSize: 14, textAlign: "center" }}>
              ScorePulse v1.0.0
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}