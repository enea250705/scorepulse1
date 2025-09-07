import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { TeamBadge } from "./TeamBadge";
import { EventChip } from "./EventChip";
import { Match } from "@/types/sports";
import { ChevronRight, Clock } from "lucide-react-native";

interface MatchRowProps {
  match: Match;
  onPress: () => void;
  showTime?: boolean;
}

export function MatchRow({ match, onPress, showTime = false }: MatchRowProps) {
  const getStatusColor = () => {
    switch (match.status) {
      case "live":
        return "#00ff88";
      case "finished":
        return "#666";
      case "scheduled":
        return "#fff";
      default:
        return "#666";
    }
  };

  const getStatusText = () => {
    if (match.status === "live") {
      return `${match.minute}'`;
    }
    if (match.status === "scheduled") {
      return showTime ? match.time : "vs";
    }
    return "FT";
  };

  const recentEvents = match.events
    .filter(event => ["goal", "red_card", "yellow_card"].includes(event.type))
    .slice(-3);

  const isLive = match.status === "live";
  const isScheduled = match.status === "scheduled";

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.container,
        isLive && styles.liveContainer,
      ]}
      activeOpacity={0.7}
    >
      {/* Live indicator */}
      {isLive && <View style={styles.liveIndicator} />}
      
      {/* Header with league and time */}
      <View style={styles.header}>
        <View style={styles.leagueContainer}>
          <Text style={styles.leagueText}>
            {match.league.name}
          </Text>
          {isLive && (
            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LIVE</Text>
            </View>
          )}
        </View>
        
        <View style={styles.timeContainer}>
          {isScheduled && (
            <>
              <Clock color="#666" size={12} strokeWidth={2} />
              <Text style={styles.timeText}>{match.time}</Text>
            </>
          )}
          <ChevronRight color="#333" size={16} strokeWidth={2} />
        </View>
      </View>

      {/* Teams and Score */}
      <View style={styles.matchContent}>
        {/* Home Team */}
        <View style={styles.teamContainer}>
          <TeamBadge team={match.homeTeam} size={36} />
          <View style={styles.teamInfo}>
            <Text style={styles.teamName} numberOfLines={1}>
              {match.homeTeam.name}
            </Text>
            <Text style={styles.teamShortName} numberOfLines={1}>
              {match.homeTeam.shortName || match.homeTeam.name}
            </Text>
          </View>
        </View>

        {/* Score/Status */}
        <View style={styles.scoreContainer}>
          {isScheduled ? (
            <Text style={[styles.vsText, { color: getStatusColor() }]}>
              VS
            </Text>
          ) : (
            <>
              <View style={styles.scoreRow}>
                <Text style={styles.score}>
                  {match.homeScore}
                </Text>
                <Text style={styles.scoreSeparator}>:</Text>
                <Text style={styles.score}>
                  {match.awayScore}
                </Text>
              </View>
              <Text style={[styles.statusText, { color: getStatusColor() }]}>
                {getStatusText()}
              </Text>
            </>
          )}
        </View>

        {/* Away Team */}
        <View style={[styles.teamContainer, styles.awayTeam]}>
          <View style={[styles.teamInfo, styles.awayTeamInfo]}>
            <Text style={[styles.teamName, styles.awayTeamName]} numberOfLines={1}>
              {match.awayTeam.name}
            </Text>
            <Text style={[styles.teamShortName, styles.awayTeamShortName]} numberOfLines={1}>
              {match.awayTeam.shortName || match.awayTeam.name}
            </Text>
          </View>
          <TeamBadge team={match.awayTeam} size={36} />
        </View>
      </View>

      {/* Recent Events */}
      {recentEvents.length > 0 && (
        <View style={styles.eventsContainer}>
          <View style={styles.eventsDivider} />
          <View style={styles.eventsRow}>
            {recentEvents.map((event, index) => (
              <EventChip key={index} event={event} />
            ))}
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#111",
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#222",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  liveContainer: {
    borderColor: "#00ff88",
    backgroundColor: "#0a1a0f",
  },
  liveIndicator: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: "#00ff88",
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  leagueContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  leagueText: {
    color: "#888",
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#00ff88",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 8,
  },
  liveDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#000",
    marginRight: 4,
  },
  liveText: {
    color: "#000",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  timeText: {
    color: "#666",
    fontSize: 12,
    fontWeight: "600",
  },
  matchContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  teamContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  awayTeam: {
    justifyContent: "flex-end",
  },
  teamInfo: {
    marginLeft: 12,
    flex: 1,
  },
  awayTeamInfo: {
    marginLeft: 0,
    marginRight: 12,
    alignItems: "flex-end",
  },
  teamName: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  awayTeamName: {
    textAlign: "right",
  },
  teamShortName: {
    color: "#666",
    fontSize: 12,
    fontWeight: "500",
    marginTop: 2,
  },
  awayTeamShortName: {
    textAlign: "right",
  },
  scoreContainer: {
    alignItems: "center",
    paddingHorizontal: 20,
    minWidth: 80,
  },
  scoreRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  score: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  scoreSeparator: {
    color: "#333",
    fontSize: 20,
    fontWeight: "600",
    marginHorizontal: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
    marginTop: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  vsText: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 1,
  },
  eventsContainer: {
    marginTop: 12,
  },
  eventsDivider: {
    height: 1,
    backgroundColor: "#222",
    marginBottom: 12,
  },
  eventsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
});