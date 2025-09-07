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
  Switch
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Star, Heart, Bell, Settings, Plus, Search } from "lucide-react-native";
import { router } from "expo-router";

import { useFavoriteMatches } from "@/hooks/useFavoriteMatches";
import { useFavorites } from "@/stores/favoritesStore";
import { useOffline } from "@/providers/OfflineProvider";
import { Match } from "@/types/sports";

const TABS = ["TEAMS", "PLAYERS", "MATCHES"] as const;
type Tab = typeof TABS[number];

const MOCK_FAVORITE_TEAMS = [
  { id: "1", name: "Liverpool", shortName: "LIV", league: "Premier League", country: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", form: ["W", "W", "D", "W", "L"], nextMatch: "vs Arsenal • Today 15:30" },
  { id: "2", name: "Barcelona", shortName: "BAR", league: "La Liga", country: "🇪🇸", form: ["W", "W", "W", "D", "W"], nextMatch: "vs Real Madrid • Tomorrow 20:00" },
  { id: "3", name: "Bayern Munich", shortName: "BAY", league: "Bundesliga", country: "🇩🇪", form: ["W", "L", "W", "W", "W"], nextMatch: "vs Dortmund • Sat 18:30" },
  { id: "4", name: "Juventus", shortName: "JUV", league: "Serie A", country: "🇮🇹", form: ["D", "W", "W", "L", "W"], nextMatch: "vs Milan • Sun 20:45" },
];

const MOCK_FAVORITE_PLAYERS = [
  { id: "1", name: "Mohamed Salah", team: "Liverpool", position: "RW", goals: 18, assists: 12, rating: 8.2, nextMatch: "vs Arsenal • Today 15:30" },
  { id: "2", name: "Erling Haaland", team: "Man City", position: "ST", goals: 24, assists: 5, rating: 8.8, nextMatch: "vs Chelsea • Tomorrow 17:30" },
  { id: "3", name: "Kylian Mbappé", team: "PSG", position: "LW", goals: 21, assists: 8, rating: 8.5, nextMatch: "vs Lyon • Sat 21:00" },
  { id: "4", name: "Robert Lewandowski", team: "Barcelona", position: "ST", goals: 16, assists: 4, rating: 8.1, nextMatch: "vs Real Madrid • Tomorrow 20:00" },
];

export default function FavoritesScreen() {
  const [activeTab, setActiveTab] = useState<Tab>("TEAMS");
  const [refreshing, setRefreshing] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const { data: favoriteMatches, refetch } = useFavoriteMatches();
  const { favoriteTeams, toggleFavoriteTeam } = useFavorites();
  const { isOffline } = useOffline();
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  
  useEffect(() => {
    // Pulse animation for live matches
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
  }, [pulseAnim]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const renderMatch = useCallback((match: Match) => {
    const isLive = match.status === "live";
    const isScheduled = match.status === "scheduled";
    
    return (
      <TouchableOpacity
        key={match.id}
        style={[
          styles.matchCard,
          isLive && styles.liveMatchCard
        ]}
        onPress={() => router.push(`/match/${match.id}`)}
        activeOpacity={0.7}
      >
        {isLive && <View style={styles.liveIndicator} />}
        
        <View style={styles.matchHeader}>
          <View style={styles.leagueInfo}>
            <Text style={styles.leagueName}>{match.league.name}</Text>
          </View>
          
          {isLive && (
            <View style={styles.liveStatus}>
              <Animated.View style={[styles.livePulse, { transform: [{ scale: pulseAnim }] }]} />
              <Text style={styles.liveText}>LIVE</Text>
              <Text style={styles.minuteText}>{match.minute}&apos;</Text>
            </View>
          )}
          
          {isScheduled && (
            <Text style={styles.timeText}>{match.time}</Text>
          )}
        </View>

        <View style={styles.matchContent}>
          <View style={styles.teamRow}>
            <View style={styles.teamInfo}>
              <View style={styles.teamBadge}>
                <Text style={styles.teamBadgeText}>
                  {match.homeTeam.name.slice(0, 3).toUpperCase()}
                </Text>
              </View>
              <Text style={styles.teamName} numberOfLines={1}>
                {match.homeTeam.name}
              </Text>
            </View>
            
            <Text style={[
              styles.score,
              isLive && styles.liveScore
            ]}>
              {isScheduled ? "VS" : match.homeScore}
            </Text>
          </View>

          <View style={styles.teamRow}>
            <View style={styles.teamInfo}>
              <View style={styles.teamBadge}>
                <Text style={styles.teamBadgeText}>
                  {match.awayTeam.name.slice(0, 3).toUpperCase()}
                </Text>
              </View>
              <Text style={styles.teamName} numberOfLines={1}>
                {match.awayTeam.name}
              </Text>
            </View>
            
            {!isScheduled && (
              <Text style={[
                styles.score,
                isLive && styles.liveScore
              ]}>
                {match.awayScore}
              </Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  }, [pulseAnim]);

  const renderTeamCard = (team: typeof MOCK_FAVORITE_TEAMS[0]) => (
    <View key={team.id} style={styles.teamCard}>
      <View style={styles.teamCardHeader}>
        <View style={styles.teamInfo}>
          <View style={styles.teamBadge}>
            <Text style={styles.teamBadgeText}>{team.shortName}</Text>
          </View>
          <View style={styles.teamDetails}>
            <Text style={styles.teamName}>{team.name}</Text>
            <Text style={styles.teamLeague}>{team.country} {team.league}</Text>
          </View>
        </View>
        
        <TouchableOpacity 
          style={styles.favoriteButton}
          onPress={() => toggleFavoriteTeam(team.id)}
        >
          <Star 
            color="#FFD700" 
            size={20} 
            fill={favoriteTeams.includes(team.id) ? "#FFD700" : "transparent"} 
          />
        </TouchableOpacity>
      </View>

      <View style={styles.teamForm}>
        <Text style={styles.formLabel}>FORM</Text>
        <View style={styles.formIndicators}>
          {team.form.map((result, index) => (
            <View 
              key={index} 
              style={[
                styles.formDot,
                result === "W" && styles.formWin,
                result === "D" && styles.formDraw,
                result === "L" && styles.formLoss,
              ]}
            >
              <Text style={styles.formText}>{result}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.nextMatch}>
        <Text style={styles.nextMatchLabel}>NEXT MATCH</Text>
        <Text style={styles.nextMatchText}>{team.nextMatch}</Text>
      </View>

      <View style={styles.teamActions}>
        <TouchableOpacity style={styles.actionButton}>
          <Bell color="#8B8B8B" size={16} />
          <Text style={styles.actionText}>Alerts</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Heart color="#8B8B8B" size={16} />
          <Text style={styles.actionText}>Follow</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderPlayerCard = (player: typeof MOCK_FAVORITE_PLAYERS[0]) => (
    <View key={player.id} style={styles.playerCard}>
      <View style={styles.playerCardHeader}>
        <View style={styles.playerInfo}>
          <View style={styles.playerAvatar}>
            <Text style={styles.playerInitials}>
              {player.name.split(" ").map(n => n[0]).join("")}
            </Text>
          </View>
          <View style={styles.playerDetails}>
            <Text style={styles.playerName}>{player.name}</Text>
            <Text style={styles.playerTeam}>{player.team} • {player.position}</Text>
          </View>
        </View>
        
        <View style={styles.playerRating}>
          <Text style={styles.ratingValue}>{player.rating}</Text>
          <Text style={styles.ratingLabel}>RATING</Text>
        </View>
      </View>

      <View style={styles.playerStats}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{player.goals}</Text>
          <Text style={styles.statLabel}>GOALS</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{player.assists}</Text>
          <Text style={styles.statLabel}>ASSISTS</Text>
        </View>
      </View>

      <View style={styles.nextMatch}>
        <Text style={styles.nextMatchLabel}>NEXT MATCH</Text>
        <Text style={styles.nextMatchText}>{player.nextMatch}</Text>
      </View>

      <View style={styles.playerActions}>
        <TouchableOpacity style={styles.actionButton}>
          <Bell color="#8B8B8B" size={16} />
          <Text style={styles.actionText}>Alerts</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Star color="#8B8B8B" size={16} />
          <Text style={styles.actionText}>Favorite</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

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
          <Text style={styles.headerTitle}>FAVORITES</Text>
          
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.iconButton} onPress={() => router.push("/search")}>
              <Search color="#FFFFFF" size={20} strokeWidth={2} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton}>
              <Plus color="#FFFFFF" size={20} strokeWidth={2} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton}>
              <Settings color="#FFFFFF" size={20} strokeWidth={2} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Notifications Toggle */}
        <View style={styles.notificationToggle}>
          <View style={styles.toggleInfo}>
            <Bell color="#8B8B8B" size={16} />
            <Text style={styles.toggleLabel}>Push Notifications</Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            trackColor={{ false: "#2A2A2A", true: "#00DC82" }}
            thumbColor={notificationsEnabled ? "#FFFFFF" : "#8B8B8B"}
          />
        </View>

        {/* Tabs */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.tabs}
          contentContainerStyle={styles.tabsContent}
        >
          {TABS.map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.activeTab]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </Animated.View>

      {/* Offline Banner */}
      {isOffline && (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineText}>You&apos;re offline • Showing cached data</Text>
        </View>
      )}

      {/* Content */}
      <Animated.ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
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
        {activeTab === "TEAMS" && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>YOUR TEAMS</Text>
              <Text style={styles.sectionCount}>{MOCK_FAVORITE_TEAMS.length}</Text>
            </View>
            
            {MOCK_FAVORITE_TEAMS.length === 0 ? (
              <View style={styles.emptyState}>
                <Star color="#4A4A4A" size={48} strokeWidth={1} />
                <Text style={styles.emptyTitle}>No favorite teams</Text>
                <Text style={styles.emptySubtitle}>
                  Add teams to get personalized updates and notifications
                </Text>
                <TouchableOpacity style={styles.addButton}>
                  <Plus color="#00DC82" size={20} />
                  <Text style={styles.addButtonText}>Add Teams</Text>
                </TouchableOpacity>
              </View>
            ) : (
              MOCK_FAVORITE_TEAMS.map(renderTeamCard)
            )}
          </View>
        )}

        {activeTab === "PLAYERS" && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>YOUR PLAYERS</Text>
              <Text style={styles.sectionCount}>{MOCK_FAVORITE_PLAYERS.length}</Text>
            </View>
            
            {MOCK_FAVORITE_PLAYERS.length === 0 ? (
              <View style={styles.emptyState}>
                <Heart color="#4A4A4A" size={48} strokeWidth={1} />
                <Text style={styles.emptyTitle}>No favorite players</Text>
                <Text style={styles.emptySubtitle}>
                  Follow players to track their performance and get updates
                </Text>
                <TouchableOpacity style={styles.addButton}>
                  <Plus color="#00DC82" size={20} />
                  <Text style={styles.addButtonText}>Add Players</Text>
                </TouchableOpacity>
              </View>
            ) : (
              MOCK_FAVORITE_PLAYERS.map(renderPlayerCard)
            )}
          </View>
        )}

        {activeTab === "MATCHES" && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>YOUR MATCHES</Text>
              <Text style={styles.sectionCount}>{favoriteMatches?.length || 0}</Text>
            </View>
            
            {!favoriteMatches || favoriteMatches.length === 0 ? (
              <View style={styles.emptyState}>
                <Bell color="#4A4A4A" size={48} strokeWidth={1} />
                <Text style={styles.emptyTitle}>No matches to show</Text>
                <Text style={styles.emptySubtitle}>
                  Add favorite teams to see their upcoming and live matches
                </Text>
              </View>
            ) : (
              favoriteMatches.map(renderMatch)
            )}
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
  notificationToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#2A2A2A",
  },
  toggleInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  toggleLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#8B8B8B",
  },
  tabs: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#2A2A2A",
  },
  tabsContent: {
    paddingHorizontal: 16,
    gap: 24,
  },
  tab: {
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: "#00DC82",
  },
  tabText: {
    color: "#8B8B8B",
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  activeTabText: {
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
  content: {
    flex: 1,
  },
  contentContainer: {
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
  teamCard: {
    backgroundColor: "#1C1C1C",
    marginHorizontal: 8,
    marginVertical: 4,
    borderRadius: 12,
    padding: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#2A2A2A",
  },
  teamCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  teamInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  teamBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#252525",
    alignItems: "center",
    justifyContent: "center",
  },
  teamBadgeText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#8B8B8B",
  },
  teamDetails: {
    flex: 1,
  },
  teamName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 2,
  },
  teamLeague: {
    fontSize: 12,
    color: "#8B8B8B",
  },
  favoriteButton: {
    padding: 8,
  },
  teamForm: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#8B8B8B",
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  formIndicators: {
    flexDirection: "row",
    gap: 6,
  },
  formDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  formWin: {
    backgroundColor: "#00DC82",
  },
  formDraw: {
    backgroundColor: "#FFD700",
  },
  formLoss: {
    backgroundColor: "#FF3B30",
  },
  formText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#000000",
  },
  nextMatch: {
    marginBottom: 16,
  },
  nextMatchLabel: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#8B8B8B",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  nextMatchText: {
    fontSize: 12,
    color: "#FFFFFF",
    fontWeight: "500",
  },
  teamActions: {
    flexDirection: "row",
    gap: 16,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "#252525",
    borderRadius: 16,
  },
  actionText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#8B8B8B",
  },
  playerCard: {
    backgroundColor: "#1C1C1C",
    marginHorizontal: 8,
    marginVertical: 4,
    borderRadius: 12,
    padding: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#2A2A2A",
  },
  playerCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  playerInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  playerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#00DC82",
    alignItems: "center",
    justifyContent: "center",
  },
  playerInitials: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#000000",
  },
  playerDetails: {
    flex: 1,
  },
  playerName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 2,
  },
  playerTeam: {
    fontSize: 12,
    color: "#8B8B8B",
  },
  playerRating: {
    alignItems: "center",
  },
  ratingValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#00DC82",
  },
  ratingLabel: {
    fontSize: 9,
    fontWeight: "600",
    color: "#8B8B8B",
    letterSpacing: 0.5,
  },
  playerStats: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 16,
    paddingVertical: 12,
    backgroundColor: "#161616",
    borderRadius: 8,
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#8B8B8B",
    letterSpacing: 0.5,
    marginTop: 2,
  },
  playerActions: {
    flexDirection: "row",
    gap: 16,
  },
  matchCard: {
    backgroundColor: "#1C1C1C",
    marginHorizontal: 8,
    marginVertical: 4,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#2A2A2A",
  },
  liveMatchCard: {
    borderColor: "#00DC82",
    backgroundColor: "rgba(0, 220, 130, 0.05)",
  },
  liveIndicator: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    backgroundColor: "#00DC82",
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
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
  leagueName: {
    fontSize: 11,
    fontWeight: "600",
    color: "#8B8B8B",
    letterSpacing: 0.5,
  },
  liveStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  livePulse: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FF3B30",
  },
  liveText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#FF3B30",
    letterSpacing: 0.5,
  },
  minuteText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#00DC82",
  },
  timeText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#8B8B8B",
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
  score: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    minWidth: 30,
  },
  liveScore: {
    color: "#00DC82",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#8B8B8B",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 24,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: "rgba(0, 220, 130, 0.1)",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#00DC82",
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#00DC82",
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