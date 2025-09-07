import React, { useState, useRef, useEffect } from "react";
import { 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  StyleSheet,
  StatusBar,
  Animated
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Star, Bell, Share2 } from "lucide-react-native";
import { useMatchDetails } from "@/hooks/useMatchDetails";
import { useFavorites } from "@/stores/favoritesStore";

type Tab = "SUMMARY" | "STATS" | "LINEUPS" | "TABLE" | "H2H";

const TABS: Tab[] = ["SUMMARY", "STATS", "LINEUPS", "TABLE", "H2H"];

// Mock lineup data
const FORMATIONS = {
  home: "4-3-3",
  away: "4-2-3-1"
};

const LINEUPS = {
  home: {
    formation: "4-3-3",
    players: [
      { number: 1, name: "Alisson", position: "GK", rating: 7.2 },
      { number: 66, name: "Alexander-Arnold", position: "RB", rating: 7.8, yellowCard: true },
      { number: 4, name: "Van Dijk", position: "CB", rating: 8.1 },
      { number: 5, name: "Konaté", position: "CB", rating: 7.5 },
      { number: 26, name: "Robertson", position: "LB", rating: 7.6 },
      { number: 3, name: "Fabinho", position: "CDM", rating: 7.3, substituted: 65 },
      { number: 14, name: "Henderson", position: "CM", rating: 7.0 },
      { number: 8, name: "Keïta", position: "CM", rating: 6.8, substituted: 72 },
      { number: 11, name: "Salah", position: "RW", rating: 8.5, goal: true },
      { number: 9, name: "Firmino", position: "CF", rating: 7.7, assist: true },
      { number: 10, name: "Mané", position: "LW", rating: 8.2, goal: true },
    ],
    substitutes: [
      { number: 62, name: "Kelleher", position: "GK" },
      { number: 21, name: "Tsimikas", position: "DEF" },
      { number: 32, name: "Matip", position: "DEF" },
      { number: 17, name: "Jones", position: "MID", substitutedOn: 65 },
      { number: 15, name: "Oxlade-Chamberlain", position: "MID" },
      { number: 6, name: "Thiago", position: "MID", substitutedOn: 72 },
      { number: 20, name: "Jota", position: "FW" },
    ]
  },
  away: {
    formation: "4-2-3-1",
    players: [
      { number: 31, name: "Ederson", position: "GK", rating: 7.0 },
      { number: 2, name: "Walker", position: "RB", rating: 7.2 },
      { number: 3, name: "Rúben Dias", position: "CB", rating: 7.8 },
      { number: 14, name: "Laporte", position: "CB", rating: 7.5 },
      { number: 27, name: "Cancelo", position: "LB", rating: 7.7 },
      { number: 16, name: "Rodri", position: "CDM", rating: 7.9 },
      { number: 8, name: "Gündogan", position: "CDM", rating: 7.4 },
      { number: 20, name: "Bernardo Silva", position: "RAM", rating: 8.0 },
      { number: 17, name: "De Bruyne", position: "CAM", rating: 8.3, assist: true },
      { number: 47, name: "Foden", position: "LAM", rating: 7.6, yellowCard: true },
      { number: 9, name: "Haaland", position: "ST", rating: 7.1 },
    ],
    substitutes: [
      { number: 18, name: "Ortega", position: "GK" },
      { number: 6, name: "Aké", position: "DEF" },
      { number: 5, name: "Stones", position: "DEF" },
      { number: 25, name: "Akanji", position: "DEF" },
      { number: 4, name: "Phillips", position: "MID" },
      { number: 10, name: "Grealish", position: "MID" },
      { number: 26, name: "Mahrez", position: "FW" },
      { number: 19, name: "Álvarez", position: "FW" },
    ]
  }
};

const H2H_MATCHES = [
  { date: "10 Apr 2022", home: "Man City", away: "Liverpool", score: "2-2", competition: "Premier League" },
  { date: "16 Apr 2022", home: "Man City", away: "Liverpool", score: "3-2", competition: "FA Cup" },
  { date: "03 Oct 2021", home: "Liverpool", away: "Man City", score: "2-2", competition: "Premier League" },
  { date: "07 Feb 2021", home: "Liverpool", away: "Man City", score: "1-4", competition: "Premier League" },
  { date: "08 Nov 2020", home: "Man City", away: "Liverpool", score: "1-1", competition: "Premier League" },
];

export default function MatchDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<Tab>("SUMMARY");
  const { data: match } = useMatchDetails(id!);
  const { favoriteTeams, toggleFavoriteTeam } = useFavorites();
  const insets = useSafeAreaInsets();
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (match?.status === "live") {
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
    }
  }, [match?.status, pulseAnim]);

  if (!match) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading match...</Text>
        </View>
      </View>
    );
  }

  const isHomeFavorite = favoriteTeams.includes(match.homeTeam.id);
  const isAwayFavorite = favoriteTeams.includes(match.awayTeam.id);

  const renderSummary = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Match Events Timeline */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>MATCH EVENTS</Text>
        <View style={styles.timeline}>
          {match.events.map((event, index) => (
            <View key={index} style={styles.timelineItem}>
              <View style={styles.timelineMinute}>
                <Text style={styles.minuteText}>{event.minute}&apos;</Text>
              </View>
              <View style={styles.timelineDot} />
              <View style={styles.timelineContent}>
                <View style={styles.eventRow}>
                  <View style={styles.eventIcon}>
                    {event.type === "goal" && <Text style={styles.iconText}>⚽</Text>}
                    {event.type === "yellow_card" && <View style={styles.yellowCard} />}
                    {event.type === "red_card" && <View style={styles.redCard} />}
                    {event.type === "substitution" && <Text style={styles.iconText}>🔄</Text>}
                    {event.type === "var" && <Text style={styles.iconText}>📺</Text>}
                  </View>
                  <View style={styles.eventDetails}>
                    <Text style={styles.eventPlayer}>{event.player}</Text>
                    <Text style={styles.eventDescription}>{event.description}</Text>
                  </View>
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Key Stats Preview */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>KEY STATS</Text>
        <View style={styles.keyStats}>
          {match.stats.slice(0, 5).map((stat, index) => (
            <View key={index} style={styles.statRow}>
              <Text style={styles.statValue}>{stat.home}</Text>
              <Text style={styles.statName}>{stat.name}</Text>
              <Text style={styles.statValue}>{stat.away}</Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );

  const renderStats = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <View style={styles.section}>
        {match.stats.map((stat, index) => (
          <View key={index} style={styles.statItem}>
            <Text style={styles.statHomeValue}>{stat.home}</Text>
            <View style={styles.statBarContainer}>
              <View style={styles.statBarBackground}>
                <Animated.View 
                  style={[
                    styles.statBarHome,
                    { 
                      width: `${(parseInt(String(stat.home)) / (parseInt(String(stat.home)) + parseInt(String(stat.away)))) * 100}%` 
                    }
                  ]} 
                />
              </View>
              <Text style={styles.statLabel}>{stat.name}</Text>
            </View>
            <Text style={styles.statAwayValue}>{stat.away}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  const renderLineups = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Formations */}
      <View style={styles.formationsHeader}>
        <Text style={styles.formationText}>{FORMATIONS.home}</Text>
        <Text style={styles.formationLabel}>FORMATION</Text>
        <Text style={styles.formationText}>{FORMATIONS.away}</Text>
      </View>

      {/* Field View */}
      <View style={styles.fieldContainer}>
        <View style={styles.field}>
          {/* Home Team */}
          <View style={styles.halfField}>
            <View style={styles.fieldRow}>
              <View style={styles.playerPosition}>
                <Text style={styles.playerNumber}>1</Text>
              </View>
            </View>
            <View style={styles.fieldRow}>
              {[66, 4, 5, 26].map(num => (
                <View key={num} style={styles.playerPosition}>
                  <Text style={styles.playerNumber}>{num}</Text>
                </View>
              ))}
            </View>
            <View style={styles.fieldRow}>
              {[3, 14, 8].map(num => (
                <View key={num} style={styles.playerPosition}>
                  <Text style={styles.playerNumber}>{num}</Text>
                </View>
              ))}
            </View>
            <View style={styles.fieldRow}>
              {[11, 9, 10].map(num => (
                <View key={num} style={styles.playerPosition}>
                  <Text style={styles.playerNumber}>{num}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Away Team */}
          <View style={styles.halfField}>
            <View style={styles.fieldRow}>
              <View style={styles.playerPositionAway}>
                <Text style={styles.playerNumber}>9</Text>
              </View>
            </View>
            <View style={styles.fieldRow}>
              {[20, 17, 47].map(num => (
                <View key={num} style={styles.playerPositionAway}>
                  <Text style={styles.playerNumber}>{num}</Text>
                </View>
              ))}
            </View>
            <View style={styles.fieldRow}>
              {[16, 8].map(num => (
                <View key={num} style={styles.playerPositionAway}>
                  <Text style={styles.playerNumber}>{num}</Text>
                </View>
              ))}
            </View>
            <View style={styles.fieldRow}>
              {[2, 3, 14, 27].map(num => (
                <View key={num} style={styles.playerPositionAway}>
                  <Text style={styles.playerNumber}>{num}</Text>
                </View>
              ))}
            </View>
            <View style={styles.fieldRow}>
              <View style={styles.playerPositionAway}>
                <Text style={styles.playerNumber}>31</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Lineups Lists */}
      <View style={styles.lineupsContainer}>
        <View style={styles.teamLineup}>
          <Text style={styles.teamLineupTitle}>{match.homeTeam.name}</Text>
          {LINEUPS.home.players.map((player, index) => (
            <View key={index} style={styles.playerRow}>
              <View style={styles.playerInfo}>
                <Text style={styles.playerNum}>{player.number}</Text>
                <Text style={styles.playerName}>{player.name}</Text>
                {player.yellowCard && <View style={styles.smallYellowCard} />}
                {('goal' in player && player.goal) ? <Text style={styles.goalIcon}>⚽</Text> : null}
                {('assist' in player && player.assist) ? <Text style={styles.assistIcon}>🅰️</Text> : null}
              </View>
              <Text style={styles.playerRating}>{player.rating}</Text>
              {('substituted' in player && player.substituted) && (
                <Text style={styles.subMinute}>{player.substituted}&apos;</Text>
              )}
            </View>
          ))}
          
          <Text style={styles.subsTitle}>SUBSTITUTES</Text>
          {LINEUPS.home.substitutes.map((player, index) => (
            <View key={index} style={styles.playerRow}>
              <View style={styles.playerInfo}>
                <Text style={styles.playerNum}>{player.number}</Text>
                <Text style={styles.playerName}>{player.name}</Text>
                {player.substitutedOn && (
                  <Text style={styles.subOn}>↑ {player.substitutedOn}&apos;</Text>
                )}
              </View>
            </View>
          ))}
        </View>

        <View style={styles.teamLineup}>
          <Text style={styles.teamLineupTitle}>{match.awayTeam.name}</Text>
          {LINEUPS.away.players.map((player, index) => (
            <View key={index} style={styles.playerRow}>
              <View style={styles.playerInfo}>
                <Text style={styles.playerNum}>{player.number}</Text>
                <Text style={styles.playerName}>{player.name}</Text>
                {player.yellowCard && <View style={styles.smallYellowCard} />}
                {('goal' in player && player.goal) ? <Text style={styles.goalIcon}>⚽</Text> : null}
                {('assist' in player && player.assist) ? <Text style={styles.assistIcon}>🅰️</Text> : null}
              </View>
              <Text style={styles.playerRating}>{player.rating}</Text>
            </View>
          ))}
          
          <Text style={styles.subsTitle}>SUBSTITUTES</Text>
          {LINEUPS.away.substitutes.map((player, index) => (
            <View key={index} style={styles.playerRow}>
              <View style={styles.playerInfo}>
                <Text style={styles.playerNum}>{player.number}</Text>
                <Text style={styles.playerName}>{player.name}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );

  const renderTable = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>PREMIER LEAGUE TABLE</Text>
        <View style={styles.tableHeader}>
          <Text style={styles.tablePos}>#</Text>
          <Text style={styles.tableTeam}>Team</Text>
          <Text style={styles.tableStat}>P</Text>
          <Text style={styles.tableStat}>W</Text>
          <Text style={styles.tableStat}>D</Text>
          <Text style={styles.tableStat}>L</Text>
          <Text style={styles.tableStat}>GD</Text>
          <Text style={styles.tablePoints}>Pts</Text>
        </View>
        {[
          { pos: 1, team: "Man City", p: 29, w: 22, d: 4, l: 3, gd: 51, pts: 70 },
          { pos: 2, team: "Liverpool", p: 29, w: 21, d: 6, l: 2, gd: 55, pts: 69 },
          { pos: 3, team: "Chelsea", p: 29, w: 17, d: 8, l: 4, gd: 35, pts: 59 },
          { pos: 4, team: "Arsenal", p: 28, w: 17, d: 3, l: 8, gd: 13, pts: 54 },
          { pos: 5, team: "Man United", p: 29, w: 14, d: 9, l: 6, gd: 8, pts: 51 },
        ].map((row, index) => (
          <View key={index} style={[
            styles.tableRow,
            (row.team === match.homeTeam.name || row.team === match.awayTeam.name) && styles.tableRowHighlight
          ]}>
            <Text style={styles.tablePos}>{row.pos}</Text>
            <Text style={styles.tableTeam}>{row.team}</Text>
            <Text style={styles.tableStat}>{row.p}</Text>
            <Text style={styles.tableStat}>{row.w}</Text>
            <Text style={styles.tableStat}>{row.d}</Text>
            <Text style={styles.tableStat}>{row.l}</Text>
            <Text style={styles.tableStat}>{row.gd}</Text>
            <Text style={styles.tablePoints}>{row.pts}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  const renderH2H = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>HEAD TO HEAD</Text>
        <View style={styles.h2hStats}>
          <View style={styles.h2hStatItem}>
            <Text style={styles.h2hStatValue}>3</Text>
            <Text style={styles.h2hStatLabel}>HOME WINS</Text>
          </View>
          <View style={styles.h2hStatItem}>
            <Text style={styles.h2hStatValue}>5</Text>
            <Text style={styles.h2hStatLabel}>DRAWS</Text>
          </View>
          <View style={styles.h2hStatItem}>
            <Text style={styles.h2hStatValue}>2</Text>
            <Text style={styles.h2hStatLabel}>AWAY WINS</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>LAST 5 MEETINGS</Text>
        {H2H_MATCHES.map((h2h, index) => (
          <View key={index} style={styles.h2hMatch}>
            <Text style={styles.h2hDate}>{h2h.date}</Text>
            <View style={styles.h2hScore}>
              <Text style={styles.h2hTeam}>{h2h.home}</Text>
              <Text style={styles.h2hScoreText}>{h2h.score}</Text>
              <Text style={styles.h2hTeam}>{h2h.away}</Text>
            </View>
            <Text style={styles.h2hCompetition}>{h2h.competition}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft color="#FFFFFF" size={24} />
          </TouchableOpacity>
          
          <View style={styles.headerInfo}>
            <Text style={styles.leagueText}>{match.league.name}</Text>
            {match.status === "live" && (
              <View style={styles.liveIndicator}>
                <Animated.View style={[styles.liveDot, { transform: [{ scale: pulseAnim }] }]} />
                <Text style={styles.liveText}>LIVE</Text>
              </View>
            )}
          </View>
          
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.iconButton}>
              <Bell color="#FFFFFF" size={20} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton}>
              <Share2 color="#FFFFFF" size={20} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Score Section */}
        <View style={styles.scoreSection}>
          <TouchableOpacity 
            style={styles.teamSection}
            onPress={() => toggleFavoriteTeam(match.homeTeam.id)}
          >
            <View style={styles.teamBadge}>
              <Text style={styles.badgeText}>{match.homeTeam.name.slice(0, 3).toUpperCase()}</Text>
            </View>
            <Text style={styles.teamName}>{match.homeTeam.name}</Text>
            {isHomeFavorite && <Star color="#FFD700" size={16} fill="#FFD700" />}
          </TouchableOpacity>

          <View style={styles.scoreContainer}>
            <View style={styles.scoreRow}>
              <Text style={[styles.scoreText, match.status === "live" && styles.liveScoreText]}>
                {match.homeScore}
              </Text>
              <Text style={styles.scoreSeparator}>-</Text>
              <Text style={[styles.scoreText, match.status === "live" && styles.liveScoreText]}>
                {match.awayScore}
              </Text>
            </View>
            {match.status === "live" ? (
              <Text style={styles.minuteIndicator}>{match.minute}&apos;</Text>
            ) : (
              <Text style={styles.statusText}>{match.status.toUpperCase()}</Text>
            )}
          </View>

          <TouchableOpacity 
            style={styles.teamSection}
            onPress={() => toggleFavoriteTeam(match.awayTeam.id)}
          >
            <View style={styles.teamBadge}>
              <Text style={styles.badgeText}>{match.awayTeam.name.slice(0, 3).toUpperCase()}</Text>
            </View>
            <Text style={styles.teamName}>{match.awayTeam.name}</Text>
            {isAwayFavorite && <Star color="#FFD700" size={16} fill="#FFD700" />}
          </TouchableOpacity>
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
      </View>

      {/* Tab Content */}
      <View style={styles.content}>
        {activeTab === "SUMMARY" && renderSummary()}
        {activeTab === "STATS" && renderStats()}
        {activeTab === "LINEUPS" && renderLineups()}
        {activeTab === "TABLE" && renderTable()}
        {activeTab === "H2H" && renderH2H()}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0D0D0D",
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    color: "#8B8B8B",
    fontSize: 16,
  },
  header: {
    backgroundColor: "#1C1C1C",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 5,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
  },
  headerInfo: {
    flex: 1,
    alignItems: "center",
  },
  leagueText: {
    color: "#8B8B8B",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  liveIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FF3B30",
  },
  liveText: {
    color: "#FF3B30",
    fontSize: 10,
    fontWeight: "bold",
  },
  headerActions: {
    flexDirection: "row",
    gap: 12,
  },
  iconButton: {
    padding: 4,
  },
  scoreSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  teamSection: {
    alignItems: "center",
    flex: 1,
  },
  teamBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#252525",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },
  teamName: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  scoreContainer: {
    alignItems: "center",
    paddingHorizontal: 20,
  },
  scoreRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  scoreText: {
    color: "#FFFFFF",
    fontSize: 36,
    fontWeight: "bold",
  },
  liveScoreText: {
    color: "#00DC82",
  },
  scoreSeparator: {
    color: "#4A4A4A",
    fontSize: 24,
    marginHorizontal: 12,
  },
  minuteIndicator: {
    color: "#00DC82",
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 4,
  },
  statusText: {
    color: "#8B8B8B",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 4,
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
  content: {
    flex: 1,
  },
  tabContent: {
    flex: 1,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    color: "#8B8B8B",
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 0.5,
    marginBottom: 16,
  },
  timeline: {
    paddingLeft: 20,
  },
  timelineItem: {
    flexDirection: "row",
    marginBottom: 20,
  },
  timelineMinute: {
    width: 40,
    marginRight: 12,
  },
  minuteText: {
    color: "#00DC82",
    fontSize: 12,
    fontWeight: "600",
  },
  timelineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#00DC82",
    marginTop: 4,
    marginRight: 12,
  },
  timelineContent: {
    flex: 1,
  },
  eventRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  eventIcon: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  iconText: {
    fontSize: 16,
  },
  yellowCard: {
    width: 14,
    height: 18,
    backgroundColor: "#FFD700",
    borderRadius: 2,
  },
  redCard: {
    width: 14,
    height: 18,
    backgroundColor: "#FF3B30",
    borderRadius: 2,
  },
  eventDetails: {
    flex: 1,
  },
  eventPlayer: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  eventDescription: {
    color: "#8B8B8B",
    fontSize: 12,
    marginTop: 2,
  },
  keyStats: {
    backgroundColor: "#161616",
    borderRadius: 8,
    padding: 12,
  },
  statRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  statValue: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
    width: 60,
    textAlign: "center",
  },
  statName: {
    color: "#8B8B8B",
    fontSize: 12,
    flex: 1,
    textAlign: "center",
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  statHomeValue: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
    width: 40,
    textAlign: "right",
  },
  statAwayValue: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
    width: 40,
    textAlign: "left",
  },
  statBarContainer: {
    flex: 1,
    marginHorizontal: 16,
  },
  statBarBackground: {
    height: 8,
    backgroundColor: "#252525",
    borderRadius: 4,
    overflow: "hidden",
  },
  statBarHome: {
    height: "100%",
    backgroundColor: "#00DC82",
  },
  statLabel: {
    color: "#8B8B8B",
    fontSize: 11,
    textAlign: "center",
    marginTop: 4,
  },
  formationsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#161616",
  },
  formationText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  formationLabel: {
    color: "#8B8B8B",
    fontSize: 11,
    fontWeight: "600",
  },
  fieldContainer: {
    padding: 16,
  },
  field: {
    backgroundColor: "#0F5F0F",
    borderRadius: 8,
    padding: 16,
    aspectRatio: 0.7,
  },
  halfField: {
    flex: 1,
    justifyContent: "space-around",
  },
  fieldRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginVertical: 8,
  },
  playerPosition: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#FF3B30",
    alignItems: "center",
    justifyContent: "center",
  },
  playerPositionAway: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#007AFF",
    alignItems: "center",
    justifyContent: "center",
  },
  playerNumber: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "bold",
  },
  lineupsContainer: {
    padding: 16,
  },
  teamLineup: {
    marginBottom: 24,
  },
  teamLineupTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 12,
  },
  playerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#2A2A2A",
  },
  playerInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  playerNum: {
    color: "#8B8B8B",
    fontSize: 14,
    fontWeight: "600",
    width: 24,
  },
  playerName: {
    color: "#FFFFFF",
    fontSize: 14,
    marginLeft: 12,
    flex: 1,
  },
  playerRating: {
    color: "#00DC82",
    fontSize: 14,
    fontWeight: "bold",
    marginRight: 8,
  },
  smallYellowCard: {
    width: 10,
    height: 12,
    backgroundColor: "#FFD700",
    borderRadius: 1,
    marginLeft: 8,
  },
  goalIcon: {
    fontSize: 12,
    marginLeft: 4,
  },
  assistIcon: {
    fontSize: 12,
    marginLeft: 4,
  },
  subMinute: {
    color: "#FF3B30",
    fontSize: 11,
    fontWeight: "600",
  },
  subOn: {
    color: "#00DC82",
    fontSize: 11,
    fontWeight: "600",
    marginLeft: 8,
  },
  subsTitle: {
    color: "#8B8B8B",
    fontSize: 12,
    fontWeight: "bold",
    marginTop: 16,
    marginBottom: 8,
  },
  tableHeader: {
    flexDirection: "row",
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#2A2A2A",
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#1A1A1A",
  },
  tableRowHighlight: {
    backgroundColor: "#1A1A1A",
  },
  tablePos: {
    color: "#8B8B8B",
    fontSize: 12,
    width: 30,
    textAlign: "center",
  },
  tableTeam: {
    color: "#FFFFFF",
    fontSize: 13,
    flex: 1,
    paddingLeft: 8,
  },
  tableStat: {
    color: "#8B8B8B",
    fontSize: 12,
    width: 30,
    textAlign: "center",
  },
  tablePoints: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "bold",
    width: 35,
    textAlign: "center",
  },
  h2hStats: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#161616",
    borderRadius: 8,
    padding: 16,
  },
  h2hStatItem: {
    alignItems: "center",
  },
  h2hStatValue: {
    color: "#00DC82",
    fontSize: 24,
    fontWeight: "bold",
  },
  h2hStatLabel: {
    color: "#8B8B8B",
    fontSize: 10,
    fontWeight: "600",
    marginTop: 4,
  },
  h2hMatch: {
    backgroundColor: "#161616",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  h2hDate: {
    color: "#8B8B8B",
    fontSize: 11,
    marginBottom: 8,
  },
  h2hScore: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  h2hTeam: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
  },
  h2hScoreText: {
    color: "#00DC82",
    fontSize: 16,
    fontWeight: "bold",
    marginHorizontal: 16,
  },
  h2hCompetition: {
    color: "#8B8B8B",
    fontSize: 11,
    textAlign: "center",
  },
});