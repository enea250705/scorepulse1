import React from "react";
import { View, Text, TouchableOpacity, Modal } from "react-native";
import { X } from "lucide-react-native";

interface AdInterstitialProps {
  onClose: () => void;
}

export function AdInterstitial({ onClose }: AdInterstitialProps) {
  return (
    <Modal
      visible={true}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={{
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.9)",
        justifyContent: "center",
        alignItems: "center",
      }}>
        <View style={{
          backgroundColor: "#1a1a1a",
          borderRadius: 12,
          padding: 24,
          margin: 20,
          alignItems: "center",
          minWidth: 300,
          minHeight: 400,
        }}>
          <TouchableOpacity
            onPress={onClose}
            style={{
              position: "absolute",
              top: 16,
              right: 16,
              padding: 8,
            }}
          >
            <X color="#666" size={24} />
          </TouchableOpacity>
          
          <View style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
          }}>
            <Text style={{
              color: "#666",
              fontSize: 14,
              fontWeight: "600",
              marginBottom: 16,
            }}>
              ADVERTISEMENT
            </Text>
            
            <Text style={{
              color: "#fff",
              fontSize: 24,
              fontWeight: "bold",
              textAlign: "center",
              marginBottom: 16,
            }}>
              Interstitial Ad
            </Text>
            
            <Text style={{
              color: "#666",
              fontSize: 16,
              textAlign: "center",
              lineHeight: 24,
            }}>
              This is a placeholder for an interstitial advertisement that would appear between content.
            </Text>
          </View>
          
          <TouchableOpacity
            onPress={onClose}
            style={{
              backgroundColor: "#00ff88",
              paddingHorizontal: 24,
              paddingVertical: 12,
              borderRadius: 8,
              marginTop: 20,
            }}
          >
            <Text style={{
              color: "#000",
              fontSize: 16,
              fontWeight: "600",
            }}>
              Continue
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}