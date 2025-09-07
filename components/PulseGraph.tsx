import React, { useEffect, useRef } from "react";
import { View, Animated, Dimensions } from "react-native";
import Svg, { Path, Circle } from "react-native-svg";
import { MatchEvent } from "@/types/sports";

interface PulseGraphProps {
  events: MatchEvent[];
}

const { width } = Dimensions.get("window");

export function PulseGraph({ events }: PulseGraphProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    );

    pulse.start();

    return () => pulse.stop();
  }, [pulseAnim]);

  // Generate pulse path based on events
  const generatePulsePath = () => {
    const graphWidth = width - 64;
    const graphHeight = 60;
    const baseY = graphHeight / 2;
    
    let path = `M 0 ${baseY}`;
    
    // Create heartbeat-like spikes for events
    events.forEach((event, index) => {
      const x = (event.minute / 90) * graphWidth;
      const intensity = event.intensity || 1;
      const spikeHeight = intensity * 20;
      
      // Add spike
      path += ` L ${x - 5} ${baseY}`;
      path += ` L ${x} ${baseY - spikeHeight}`;
      path += ` L ${x + 5} ${baseY}`;
    });
    
    path += ` L ${graphWidth} ${baseY}`;
    
    return path;
  };

  return (
    <View style={{
      height: 80,
      backgroundColor: "#0f0f0f",
      borderRadius: 8,
      padding: 16,
      overflow: "hidden",
    }}>
      <Svg width={width - 64} height={60}>
        {/* Pulse line */}
        <Path
          d={generatePulsePath()}
          stroke="#00ff88"
          strokeWidth={2}
          fill="none"
        />
        
        {/* Event markers */}
        {events.map((event, index) => {
          const x = (event.minute / 90) * (width - 64);
          return (
            <Animated.View
              key={index}
              style={{
                position: "absolute",
                left: x - 4,
                top: 20,
                transform: [{ scale: pulseAnim }],
              }}
            >
              <Circle
                cx={4}
                cy={4}
                r={4}
                fill="#00ff88"
              />
            </Animated.View>
          );
        })}
      </Svg>
    </View>
  );
}