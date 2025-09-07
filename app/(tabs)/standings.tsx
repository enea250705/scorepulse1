import React, { useState, useCallback, useRef } from "react";
import { 
  View, 
  Text, 
  TouchableOpacity, 
  RefreshControl, 
  StyleSheet, 
  StatusBar,
  ScrollView,
  Animated
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TrendingUp, TrendingDown, Minus, ChevronDown, Search, Filter } from "lucide-react-native";
import { router } from "expo-router";

import { useStandings } from "@/hooks/useStandings";
import { useTopScorers } from "@/hooks/useTopScorers";
import { useOffline } from "@/providers/OfflineProvider";

const LEAGUES = [
  { id: "premier-league", name: "Premier League", country: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", color: "#3C1053" },
  { id: "la-liga", name: "La Liga", country: "🇪🇸", color: "#FF6B35" },
  { id: "serie-a", name: "Serie A", country: "🇮🇹", color: "#004225" },
  { id: "bundesliga", name: "Bundesliga", country: "🇩🇪", color: "#D20515" },
  { id: "ligue-1", name: "Ligue 1", country: "🇫🇷", color: "#1E3A8A" },
  { id: "champions-league", name: "Champions League", country: "🇪🇺", color: "#0066CC" },
];

const TABS = ["TABLE", "TOP SCORERS", "ASSISTS", "CARDS"] as const;
type Tab = typeof TABS[number];

const MOCK_TOP_SCORERS = [
  { id: "1", name: "Erling Haaland", team: "Man City", goals: 24, matches: 20, avgRating: 8.8 },
  { id: "2", name: "Harry Kane", team: "Bayern Munich", goals: 22, matches: 19, avgRating: 8.5 },
  { id: "3", name: "Kylian Mbappé", team: "PSG", goals: 21, matches: 18, avgRating: 8.7 },
  { id: "4", name: "Mohamed Salah", team: "Liverpool", goals: 18, matches: 21, avgRating: 8.2 },
  { id: "5", name: "Victor Osimhen", team: "Napoli", goals: 17, matches: 19, avgRating: 8.1 },
  { id: "6", name: "Robert Lewandowski", team: "Barcelona", goals: 16, matches: 20, avgRating: 8.0 },
  { id: "7", name: "Luka Modrić", team: "Real Madrid", goals: 15, matches: 22, avgRating: 7.9 },
  { id: "8", name: "Ciro Immobile", team: "Lazio", goals: 14, matches: 18, avgRating: 7.8 },
];

const MOCK_ASSISTS = [
  { id: "1", name: "Kevin De Bruyne", team: "Man City", assists: 16, matches: 19, avgRating: 8.6 },
  { id: "2", name: "Bruno Fernandes", team: "Man United", assists: 14, matches: 21, avgRating: 8.1 },
  { id: "3", name: "Lionel Messi", team: "PSG", assists: 13, matches: 18, avgRating: 8.9 },
  { id: "4", name: "Mohamed Salah", team: "Liverpool", assists: 12, matches: 21, avgRating: 8.2 },
  { id: "5", name: "Thomas Müller", team: "Bayern Munich", assists: 11, matches: 20, avgRating: 7.8 },
];

const MOCK_CARDS = [
  { id: "1", name: "Casemiro", team: "Man United", yellow: 12, red: 2, matches: 20 },
  { id: "2", name: "Fabinho", team: "Liverpool", yellow: 10, red: 1, matches: 19 },
  { id: "3", name: "Sergio Busquets", team: "Barcelona", yellow: 9, red: 0, matches: 18 },
  { id: "4", name: "N&apos;Golo Kanté", team: "Chelsea", yellow: 8, red: 1, matches: 17 },
  { id: "5", name: "Rodri", team: "Man City", yellow: 7, red: 0, matches: 21 },
];

export default function StandingsScreen() {
  const [selectedLeague, setSelectedLeague] = useState("premier-league");
  const [activeTab, setActiveTab] = useState<Tab>("TABLE");
  const [refreshing, setRefreshing] = useState(false);
  const [showLeagueDropdown, setShowLeagueDropdown] = useState(false);
  const { data: standings, refetch: refetchStandings } = useStandings(selectedLeague);
  const { refetch: refetchTopScorers } = useTopScorers(selectedLeague);
  const { isOffline } = useOffline();
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new Animated.Value(0)).current;
  
  const selectedLeagueData = LEAGUES.find(l => l.id === selectedLeague);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetchStandings(), refetchTopScorers()]);
    setRefreshing(false);
  }, [refetchStandings, refetchTopScorers]);

  const getPositionTrend = (position: number) => {
    if (position <= 4) return { icon: TrendingUp, color: "#00DC82" };
    if (position <= 6) return { icon: TrendingUp, color: "#FFD700" };
    if (position >= 18) return { icon: TrendingDown, color: "#FF3B30" };
    return { icon: Minus, color: "#8B8B8B" };
  };

  const renderStandingsTable = () => (
    <View style={styles.tableContainer}>
      {/* Table Header */}
      <View style={styles.tableHeader}>
        <Text style={[styles.tableHeaderText, styles.positionColumn]}>#</Text>
        <Text style={[styles.tableHeaderText, styles.teamColumn]}>TEAM</Text>
        <Text style={[styles.tableHeaderText, styles.statColumn]}>P</Text>
        <Text style={[styles.tableHeaderText, styles.statColumn]}>W</Text>
        <Text style={[styles.tableHeaderText, styles.statColumn]}>D</Text>
        <Text style={[styles.tableHeaderText, styles.statColumn]}>L</Text>
        <Text style={[styles.tableHeaderText, styles.statColumn]}>GD</Text>
        <Text style={[styles.tableHeaderText, styles.pointsColumn]}>PTS</Text>
      </View>

      {/* Table Rows */}
      {standings?.map((team, index) => {
        const position = index + 1;
        const trend = getPositionTrend(position);
        const TrendIcon = trend.icon;
        
        return (
          <TouchableOpacity 
            key={index} 
            style={[
              styles.tableRow,
              position <= 4 && styles.championsLeagueRow,
              position === 5 || position === 6 && styles.europaLeagueRow,
              position >= 18 && styles.relegationRow,
            ]}
            activeOpacity={0.7}
          >
            <View style={styles.positionContainer}>
              <Text style={styles.positionText}>{position}</Text>
              <TrendIcon color={trend.color} size={12} strokeWidth={2} />
            </View>
            
            <View style={styles.teamContainer}>
              <View style={styles.teamBadge}>
                <Text style={styles.teamBadgeText}>
                  {team.team?.name?.slice(0, 3).toUpperCase() || "TBD"}
                </Text>
              </View>
              <Text style={styles.teamName} numberOfLines={1}>{team.team?.name || "Team"}</Text>
            </View>
            
            <Text style={styles.statText}>{team.played}</Text>
            <Text style={styles.statText}>{team.won}</Text>
            <Text style={styles.statText}>{team.drawn}</Text>
            <Text style={styles.statText}>{team.lost}</Text>
            <Text style={[
              styles.statText,
              team.goalDifference > 0 && styles.positiveGD,
              team.goalDifference < 0 && styles.negativeGD,
            ]}>
              {team.goalDifference > 0 ? `+${team.goalDifference}` : team.goalDifference}
            </Text>
            <Text style={styles.pointsText}>{team.points}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  const renderTopScorers = () => (
    <View style={styles.listContainer}>
      {MOCK_TOP_SCORERS.map((player, index) => (
        <TouchableOpacity key={player.id} style={styles.playerRow} activeOpacity={0.7}>
          <View style={styles.playerRank}>
            <Text style={styles.rankText}>{index + 1}</Text>
          </View>
          
          <View style={styles.playerAvatar}>
            <Text style={styles.playerInitials}>
              {player.name.split(" ").map(n => n[0]).join("")}
            </Text>
          </View>
          
          <View style={styles.playerInfo}>
            <Text style={styles.playerName}>{player.name}</Text>
            <Text style={styles.playerTeam}>{player.team}</Text>
          </View>
          
          <View style={styles.playerStats}>
            <Text style={styles.primaryStat}>{player.goals}</Text>
            <Text style={styles.statLabel}>GOALS</Text>
          </View>
          
          <View style={styles.playerStats}>
            <Text style={styles.secondaryStat}>{player.matches}</Text>
            <Text style={styles.statLabel}>MATCHES</Text>
          </View>
          
          <View style={styles.playerStats}>
            <Text style={styles.ratingText}>{player.avgRating}</Text>
            <Text style={styles.statLabel}>RATING</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderAssists = () => (
    <View style={styles.listContainer}>
      {MOCK_ASSISTS.map((player, index) => (
        <TouchableOpacity key={player.id} style={styles.playerRow} activeOpacity={0.7}>
          <View style={styles.playerRank}>
            <Text style={styles.rankText}>{index + 1}</Text>
          </View>
          
          <View style={styles.playerAvatar}>
            <Text style={styles.playerInitials}>
              {player.name.split(" ").map(n => n[0]).join("")}
            </Text>
          </View>
          
          <View style={styles.playerInfo}>
            <Text style={styles.playerName}>{player.name}</Text>
            <Text style={styles.playerTeam}>{player.team}</Text>
          </View>
          
          <View style={styles.playerStats}>
            <Text style={styles.primaryStat}>{player.assists}</Text>
            <Text style={styles.statLabel}>ASSISTS</Text>
          </View>
          
          <View style={styles.playerStats}>
            <Text style={styles.secondaryStat}>{player.matches}</Text>
            <Text style={styles.statLabel}>MATCHES</Text>
          </View>
          
          <View style={styles.playerStats}>
            <Text style={styles.ratingText}>{player.avgRating}</Text>
            <Text style={styles.statLabel}>RATING</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderCards = () => (
    <View style={styles.listContainer}>
      {MOCK_CARDS.map((player, index) => (
        <TouchableOpacity key={player.id} style={styles.playerRow} activeOpacity={0.7}>
          <View style={styles.playerRank}>
            <Text style={styles.rankText}>{index + 1}</Text>
          </View>
          
          <View style={styles.playerAvatar}>
            <Text style={styles.playerInitials}>
              {player.name.split(" ").map(n => n[0]).join("")}
            </Text>
          </View>
          
          <View style={styles.playerInfo}>
            <Text style={styles.playerName}>{player.name}</Text>
            <Text style={styles.playerTeam}>{player.team}</Text>
          </View>
          
          <View style={styles.playerStats}>
            <Text style={styles.yellowCardText}>{player.yellow}</Text>
            <Text style={styles.statLabel}>YELLOW</Text>
          </View>
          
          <View style={styles.playerStats}>
            <Text style={styles.redCardText}>{player.red}</Text>
            <Text style={styles.statLabel}>RED</Text>
          </View>
          
          <View style={styles.playerStats}>
            <Text style={styles.secondaryStat}>{player.matches}</Text>
            <Text style={styles.statLabel}>MATCHES</Text>
          </View>
        </TouchableOpacity>
      ))}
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
          <TouchableOpacity 
            style={styles.leagueSelector}
            onPress={() => setShowLeagueDropdown(!showLeagueDropdown)}
          >
            <Text style={styles.leagueFlag}>{selectedLeagueData?.country}</Text>
            <Text style={styles.leagueName}>{selectedLeagueData?.name}</Text>
            <ChevronDown color="#FFFFFF" size={16} />
          </TouchableOpacity>
          
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.iconButton}>
              <Filter color="#FFFFFF" size={20} strokeWidth={2} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton} onPress={() => router.push("/search")}>
              <Search color="#FFFFFF" size={20} strokeWidth={2} />
            </TouchableOpacity>
          </View>
        </View>

        {/* League Dropdown */}
        {showLeagueDropdown && (
          <View style={styles.leagueDropdown}>
            {LEAGUES.map(league => (
              <TouchableOpacity
                key={league.id}
                style={[
                  styles.leagueItem,
                  selectedLeague === league.id && styles.selectedLeagueItem
                ]}
                onPress={() => {
                  setSelectedLeague(league.id);
                  setShowLeagueDropdown(false);
                }}
              >
                <Text style={styles.leagueFlag}>{league.country}</Text>
                <Text style={[
                  styles.leagueItemName,
                  selectedLeague === league.id && styles.selectedLeagueItemName
                ]}>
                  {league.name}
                </Text>
                <View style={[styles.leagueDot, { backgroundColor: league.color }]} />
              </TouchableOpacity>
            ))}
          </View>
        )}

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
        {/* Legend */}
        {activeTab === "TABLE" && (
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.championsLeagueDot]} />
              <Text style={styles.legendText}>Champions League</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.europaLeagueDot]} />
              <Text style={styles.legendText}>Europa League</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.relegationDot]} />
              <Text style={styles.legendText}>Relegation</Text>
            </View>
          </View>
        )}

        {/* Tab Content */}
        {activeTab === "TABLE" && renderStandingsTable()}
        {activeTab === "TOP SCORERS" && renderTopScorers()}
        {activeTab === "ASSISTS" && renderAssists()}
        {activeTab === "CARDS" && renderCards()}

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
  leagueSelector: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  leagueFlag: {
    fontSize: 20,
  },
  leagueName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFFFFF",
    flex: 1,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  iconButton: {
    padding: 4,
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
    maxHeight: 300,
  },
  leagueItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  selectedLeagueItem: {
    backgroundColor: "#252525",
  },
  leagueItemName: {
    fontSize: 14,
    color: "#8B8B8B",
    fontWeight: "500",
    flex: 1,
  },
  selectedLeagueItemName: {
    color: "#00DC82",
  },
  leagueDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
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
  legend: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#161616",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  championsLeagueDot: {
    backgroundColor: "#00DC82",
  },
  europaLeagueDot: {
    backgroundColor: "#FFD700",
  },
  relegationDot: {
    backgroundColor: "#FF3B30",
  },
  legendText: {
    fontSize: 10,
    color: "#8B8B8B",
    fontWeight: "500",
  },
  tableContainer: {
    backgroundColor: "#1C1C1C",
    marginHorizontal: 8,
    marginVertical: 8,
    borderRadius: 12,
    overflow: "hidden",
  },
  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 8,
    backgroundColor: "#161616",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#2A2A2A",
  },
  tableHeaderText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#8B8B8B",
    letterSpacing: 0.5,
    textAlign: "center",
  },
  positionColumn: {
    width: 40,
  },
  teamColumn: {
    flex: 1,
    textAlign: "left",
    paddingLeft: 8,
  },
  statColumn: {
    width: 30,
  },
  pointsColumn: {
    width: 40,
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#2A2A2A",
  },
  championsLeagueRow: {
    borderLeftWidth: 3,
    borderLeftColor: "#00DC82",
  },
  europaLeagueRow: {
    borderLeftWidth: 3,
    borderLeftColor: "#FFD700",
  },
  relegationRow: {
    borderLeftWidth: 3,
    borderLeftColor: "#FF3B30",
  },
  positionContainer: {
    width: 40,
    alignItems: "center",
    gap: 2,
  },
  positionText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  teamContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingLeft: 8,
  },
  teamBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#252525",
    alignItems: "center",
    justifyContent: "center",
  },
  teamBadgeText: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#8B8B8B",
  },
  teamName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#FFFFFF",
    flex: 1,
  },
  statText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#8B8B8B",
    width: 30,
    textAlign: "center",
  },
  positiveGD: {
    color: "#00DC82",
  },
  negativeGD: {
    color: "#FF3B30",
  },
  pointsText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#FFFFFF",
    width: 40,
    textAlign: "center",
  },
  listContainer: {
    backgroundColor: "#1C1C1C",
    marginHorizontal: 8,
    marginVertical: 8,
    borderRadius: 12,
    overflow: "hidden",
  },
  playerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#2A2A2A",
  },
  playerRank: {
    width: 30,
    alignItems: "center",
  },
  rankText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#00DC82",
  },
  playerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#00DC82",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 12,
  },
  playerInitials: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#000000",
  },
  playerInfo: {
    flex: 1,
  },
  playerName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 2,
  },
  playerTeam: {
    fontSize: 11,
    color: "#8B8B8B",
  },
  playerStats: {
    alignItems: "center",
    marginLeft: 16,
    minWidth: 40,
  },
  primaryStat: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#00DC82",
  },
  secondaryStat: {
    fontSize: 14,
    fontWeight: "600",
    color: "#8B8B8B",
  },
  ratingText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#FFD700",
  },
  yellowCardText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#FFD700",
  },
  redCardText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#FF3B30",
  },
  statLabel: {
    fontSize: 9,
    fontWeight: "600",
    color: "#8B8B8B",
    letterSpacing: 0.5,
    marginTop: 2,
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