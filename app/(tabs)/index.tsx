import React, { useState, useCallback, useRef, useEffect } from "react";
import { 
  View, 
  Text, 
  TouchableOpacity, 
  RefreshControl, 
  StyleSheet, 
  StatusBar,
  ScrollView,
  Animated,
  Dimensions
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Search, Settings, Bell, ChevronDown } from "lucide-react-native";
import { router } from "expo-router";

import { useLiveMatches } from "@/hooks/useLiveMatches";
import { useFavorites } from "@/stores/favoritesStore";
import { useOffline } from "@/providers/OfflineProvider";
import { Sport, Match } from "@/types/sports";



const SPORTS = [
  { id: "football", name: "SOCCER", icon: "⚽" },
  { id: "basketball", name: "BASKETBALL", icon: "🏀" },
  { id: "tennis", name: "TENNIS", icon: "🎾" },
  { id: "hockey", name: "HOCKEY", icon: "🏒" },
  { id: "baseball", name: "BASEBALL", icon: "⚾" },
];

const LEAGUES = [
  { id: "all", name: "ALL", country: null },
  { id: "premier-league", name: "PREMIER LEAGUE", country: "🏴󐁧󐁢󐁥󐁮󐁧󐁿" },
  { id: "la-liga", name: "LA LIGA", country: "🇪🇸" },
  { id: "serie-a", name: "SERIE A", country: "🇮🇹" },
  { id: "bundesliga", name: "BUNDESLIGA", country: "🇩🇪" },
  { id: "ligue-1", name: "LIGUE 1", country: "🇫🇷" },
  { id: "champions-league", name: "CHAMPIONS LEAGUE", country: "🇪🇺" },
];

export default function HomeScreen() {
  const [selectedSport, setSelectedSport] = useState<Sport>("football");
  const [selectedLeague, setSelectedLeague] = useState("all");
  const [refreshing, setRefreshing] = useState(false);
  const [showLeagueDropdown, setShowLeagueDropdown] = useState(false);
  const { data: matches, refetch } = useLiveMatches(selectedSport);
  const { favoriteTeams } = useFavorites();
  const { isOffline } = useOffline();
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Pulse animation for live indicator
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const favoriteMatches = matches?.filter(match => 
    favoriteTeams.includes(match.homeTeam.id) || favoriteTeams.includes(match.awayTeam.id)
  ) || [];

  const otherMatches = matches?.filter(match => 
    !favoriteTeams.includes(match.homeTeam.id) && !favoriteTeams.includes(match.awayTeam.id)
  ) || [];

  const renderMatch = useCallback((match: Match) => (
    <TouchableOpacity
      key={match.id}
      style={styles.matchCard}
      onPress={() => router.push(`/match/${match.id}`)}
      activeOpacity={0.7}
    >
      <View style={styles.matchHeader}>
        <View style={styles.leagueInfo}>
          <Text style={styles.leagueName}>{match.league.country} • {match.league.name}</Text>
        </View>
        {match.status === "live" && (
          <View style={styles.liveIndicator}>
            <Animated.View style={[styles.liveDot, { transform: [{ scale: pulseAnim }] }]} />
            <Text style={styles.liveText}>LIVE</Text>
            <Text style={styles.minuteText}>{match.minute}&apos;</Text>
          </View>
        )}
      </View>

      <View style={styles.matchContent}>
        <View style={styles.teamRow}>
          <View style={styles.teamInfo}>
            <View style={styles.teamBadge}>
              <Text style={styles.teamBadgeText}>{match.homeTeam.name.slice(0, 3).toUpperCase()}</Text>
            </View>
            <Text style={styles.teamName} numberOfLines={1}>{match.homeTeam.name}</Text>
          </View>
          <Text style={[styles.score, match.status === "live" && styles.liveScore]}>
            {match.homeScore}
          </Text>
        </View>

        <View style={styles.teamRow}>
          <View style={styles.teamInfo}>
            <View style={styles.teamBadge}>
              <Text style={styles.teamBadgeText}>{match.awayTeam.name.slice(0, 3).toUpperCase()}</Text>
            </View>
            <Text style={styles.teamName} numberOfLines={1}>{match.awayTeam.name}</Text>
          </View>
          <Text style={[styles.score, match.status === "live" && styles.liveScore]}>
            {match.awayScore}
          </Text>
        </View>

        {match.events && match.events.length > 0 && (
          <View style={styles.eventsRow}>
            {match.events.slice(-3).map((event, idx) => (
              <View key={idx} style={styles.eventChip}>
                <Text style={styles.eventIcon}>
                  {event.type === "goal" ? "⚽" : event.type === "yellow_card" ? "🟨" : "🟥"}
                </Text>
                <Text style={styles.eventMinute}>{event.minute}&apos;</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </TouchableOpacity>
  ), [pulseAnim]);

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [1, 0.95],
    extrapolate: "clamp",
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />
      
      {/* Header */}
      <Animated.View style={[styles.header, { paddingTop: insets.top, opacity: headerOpacity }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.menuButton} onPress={() => setShowLeagueDropdown(!showLeagueDropdown)}>
            <Text style={styles.headerTitle}>FLASHSCORE</Text>
            <ChevronDown color="#00DC82" size={16} />
          </TouchableOpacity>
          
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.iconButton} onPress={() => router.push("/search")}>
              <Search color="#FFFFFF" size={20} strokeWidth={2} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton}>
              <Bell color="#FFFFFF" size={20} strokeWidth={2} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton} onPress={() => router.push("/settings")}>
              <Settings color="#FFFFFF" size={20} strokeWidth={2} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Sport Tabs */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.sportTabs}
          contentContainerStyle={styles.sportTabsContent}
        >
          {SPORTS.map(sport => (
            <TouchableOpacity
              key={sport.id}
              style={[
                styles.sportTab,
                selectedSport === sport.id && styles.sportTabActive
              ]}
              onPress={() => setSelectedSport(sport.id as Sport)}
            >
              <Text style={styles.sportIcon}>{sport.icon}</Text>
              <Text style={[
                styles.sportName,
                selectedSport === sport.id && styles.sportNameActive
              ]}>
                {sport.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* League Dropdown */}
        {showLeagueDropdown && (
          <View style={styles.leagueDropdown}>
            {LEAGUES.map(league => (
              <TouchableOpacity
                key={league.id}
                style={[
                  styles.leagueItem,
                  selectedLeague === league.id && styles.leagueItemActive
                ]}
                onPress={() => {
                  setSelectedLeague(league.id);
                  setShowLeagueDropdown(false);
                }}
              >
                {league.country && <Text style={styles.leagueFlag}>{league.country}</Text>}
                <Text style={[
                  styles.leagueName,
                  selectedLeague === league.id && styles.leagueNameActive
                ]}>
                  {league.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </Animated.View>

      {/* Offline Banner */}
      {isOffline && (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineText}>You&apos;re offline • Showing cached data</Text>
        </View>
      )}

      {/* Matches List */}
      <Animated.ScrollView
        style={styles.matchList}
        contentContainerStyle={styles.matchListContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#00DC82"
            colors={["#00DC82"]}
            progressBackgroundColor="#1C1C1C"
          />
        }
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        {/* Pinned Favorites */}
        {favoriteMatches.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>⭐ PINNED</Text>
              <Text style={styles.sectionCount}>{favoriteMatches.length}</Text>
            </View>
            {favoriteMatches.map(renderMatch)}
          </View>
        )}

        {/* Live Matches */}
        {otherMatches.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>LIVE MATCHES</Text>
              <Text style={styles.sectionCount}>{otherMatches.length}</Text>
            </View>
            {otherMatches.map(renderMatch)}
          </View>
        )}

        {/* Ad Space */}
        <View style={styles.adBanner}>
          <Text style={styles.adText}>Advertisement</Text>
        </View>
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0D0D0D",
  },
  header: {
    backgroundColor: "#1C1C1C",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 5,
    zIndex: 10,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  menuButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
    letterSpacing: 1,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  iconButton: {
    padding: 4,
  },
  sportTabs: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#2A2A2A",
  },
  sportTabsContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 24,
  },
  sportTab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 4,
  },
  sportTabActive: {
    borderBottomWidth: 2,
    borderBottomColor: "#00DC82",
  },
  sportIcon: {
    fontSize: 16,
  },
  sportName: {
    fontSize: 12,
    fontWeight: "600",
    color: "#8B8B8B",
    letterSpacing: 0.5,
  },
  sportNameActive: {
    color: "#00DC82",
  },
  leagueDropdown: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    backgroundColor: "#1C1C1C",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#2A2A2A",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 10,
  },
  leagueItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  leagueItemActive: {
    backgroundColor: "#252525",
  },
  leagueFlag: {
    fontSize: 16,
  },
  leagueName: {
    fontSize: 14,
    color: "#8B8B8B",
    fontWeight: "500",
  },
  leagueNameActive: {
    color: "#00DC82",
  },
  offlineBanner: {
    backgroundColor: "#FF6B6B",
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  offlineText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  matchList: {
    flex: 1,
  },
  matchListContent: {
    paddingBottom: 100,
  },
  section: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#161616",
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#8B8B8B",
    letterSpacing: 0.5,
  },
  sectionCount: {
    fontSize: 12,
    fontWeight: "600",
    color: "#00DC82",
  },
  matchCard: {
    backgroundColor: "#1C1C1C",
    marginHorizontal: 8,
    marginVertical: 4,
    borderRadius: 8,
    overflow: "hidden",
  },
  matchHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#161616",
  },
  leagueInfo: {
    flex: 1,
  },
  liveIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FF3B30",
  },
  liveText: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#FF3B30",
  },
  minuteText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#00DC82",
  },
  matchContent: {
    padding: 12,
  },
  teamRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  teamInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  teamBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#252525",
    alignItems: "center",
    justifyContent: "center",
  },
  teamBadgeText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#8B8B8B",
  },
  teamName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
    flex: 1,
  },
  score: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
    minWidth: 30,
    textAlign: "center",
  },
  liveScore: {
    color: "#00DC82",
  },
  eventsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#2A2A2A",
  },
  eventChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#252525",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  eventIcon: {
    fontSize: 12,
  },
  eventMinute: {
    fontSize: 10,
    fontWeight: "600",
    color: "#8B8B8B",
  },
  adBanner: {
    height: 100,
    backgroundColor: "#161616",
    marginHorizontal: 8,
    marginVertical: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  adText: {
    fontSize: 12,
    color: "#4A4A4A",
    fontWeight: "600",
  },
});