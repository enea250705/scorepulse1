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
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Calendar, Filter, Search } from "lucide-react-native";
import { router } from "expo-router";

import { useFixtures } from "@/hooks/useFixtures";
import { useFavorites } from "@/stores/favoritesStore";
import { useOffline } from "@/providers/OfflineProvider";
import { Match } from "@/types/sports";



const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

const LEAGUES = [
  { id: "all", name: "ALL LEAGUES", color: "#00DC82" },
  { id: "premier-league", name: "PREMIER LEAGUE", color: "#3C1053" },
  { id: "la-liga", name: "LA LIGA", color: "#FF6B35" },
  { id: "serie-a", name: "SERIE A", color: "#004225" },
  { id: "bundesliga", name: "BUNDESLIGA", color: "#D20515" },
  { id: "ligue-1", name: "LIGUE 1", color: "#1E3A8A" },
  { id: "champions-league", name: "UCL", color: "#0066CC" },
];

function generateDates() {
  const dates = [];
  const today = new Date();
  
  for (let i = -7; i <= 14; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    dates.push({
      date,
      day: DAYS[date.getDay()],
      dayNum: date.getDate(),
      month: MONTHS[date.getMonth()],
      isToday: i === 0,
      isPast: i < 0,
      isFuture: i > 0
    });
  }
  
  return dates;
}

export default function FixturesScreen() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedLeague, setSelectedLeague] = useState("all");
  const [refreshing, setRefreshing] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const { data: fixtures, refetch } = useFixtures("football", selectedDate);
  const { favoriteTeams } = useFavorites();
  const { isOffline } = useOffline();
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new Animated.Value(0)).current;
  const dateScrollRef = useRef<ScrollView>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  
  const dates = generateDates();
  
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

  const filteredFixtures = fixtures?.filter(match => {
    if (selectedLeague === "all") return true;
    return match.league.id === selectedLeague;
  }) || [];

  const favoriteMatches = filteredFixtures.filter(match => 
    favoriteTeams.includes(match.homeTeam.id) || favoriteTeams.includes(match.awayTeam.id)
  );

  const otherMatches = filteredFixtures.filter(match => 
    !favoriteTeams.includes(match.homeTeam.id) && !favoriteTeams.includes(match.awayTeam.id)
  );

  const renderMatch = useCallback((match: Match) => {
    const isLive = match.status === "live";
    const isScheduled = match.status === "scheduled";
    const isFinished = match.status === "finished";
    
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
            <View style={[
              styles.leagueDot, 
              { backgroundColor: LEAGUES.find(l => l.id === match.league.id)?.color || "#00DC82" }
            ]} />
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
          
          {isFinished && (
            <Text style={styles.finishedText}>FT</Text>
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
              <View style={styles.teamDetails}>
                <Text style={styles.teamName} numberOfLines={1}>
                  {match.homeTeam.name}
                </Text>
                <Text style={styles.teamShortName} numberOfLines={1}>
                  {match.homeTeam.shortName || match.homeTeam.name}
                </Text>
              </View>
            </View>
            
            <View style={styles.scoreSection}>
              {isScheduled ? (
                <Text style={styles.vsText}>VS</Text>
              ) : (
                <Text style={[
                  styles.score,
                  isLive && styles.liveScore
                ]}>
                  {match.homeScore}
                </Text>
              )}
            </View>
          </View>

          <View style={styles.teamRow}>
            <View style={styles.teamInfo}>
              <View style={styles.teamBadge}>
                <Text style={styles.teamBadgeText}>
                  {match.awayTeam.name.slice(0, 3).toUpperCase()}
                </Text>
              </View>
              <View style={styles.teamDetails}>
                <Text style={styles.teamName} numberOfLines={1}>
                  {match.awayTeam.name}
                </Text>
                <Text style={styles.teamShortName} numberOfLines={1}>
                  {match.awayTeam.shortName || match.awayTeam.name}
                </Text>
              </View>
            </View>
            
            <View style={styles.scoreSection}>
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

          {match.events && match.events.length > 0 && (
            <View style={styles.eventsRow}>
              {match.events.slice(-4).map((event, idx) => (
                <View key={idx} style={styles.eventChip}>
                  <Text style={styles.eventIcon}>
                    {event.type === "goal" ? "⚽" : 
                     event.type === "yellow_card" ? "🟨" : 
                     event.type === "red_card" ? "🟥" : "📺"}
                  </Text>
                  <Text style={styles.eventMinute}>{event.minute}&apos;</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  }, [pulseAnim]);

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
          <Text style={styles.headerTitle}>FIXTURES</Text>
          
          <View style={styles.headerActions}>
            <TouchableOpacity 
              style={styles.iconButton} 
              onPress={() => setShowFilters(!showFilters)}
            >
              <Filter color={showFilters ? "#00DC82" : "#FFFFFF"} size={20} strokeWidth={2} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton} onPress={() => router.push("/search")}>
              <Search color="#FFFFFF" size={20} strokeWidth={2} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Date Selector */}
        <ScrollView 
          ref={dateScrollRef}
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.dateScroll}
          contentContainerStyle={styles.dateScrollContent}
        >
          {dates.map((dateItem, index) => {
            const isSelected = dateItem.date.toDateString() === selectedDate.toDateString();
            
            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.dateItem,
                  isSelected && styles.selectedDateItem,
                  dateItem.isToday && !isSelected && styles.todayDateItem
                ]}
                onPress={() => setSelectedDate(dateItem.date)}
              >
                <Text style={[
                  styles.dayText,
                  isSelected && styles.selectedDayText,
                  dateItem.isToday && !isSelected && styles.todayDayText
                ]}>
                  {dateItem.day}
                </Text>
                <Text style={[
                  styles.dayNumText,
                  isSelected && styles.selectedDayNumText,
                  dateItem.isToday && !isSelected && styles.todayDayNumText
                ]}>
                  {dateItem.dayNum}
                </Text>
                <Text style={[
                  styles.monthText,
                  isSelected && styles.selectedMonthText,
                  dateItem.isToday && !isSelected && styles.todayMonthText
                ]}>
                  {dateItem.month}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* League Filters */}
        {showFilters && (
          <View style={styles.filtersContainer}>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filtersContent}
            >
              {LEAGUES.map(league => (
                <TouchableOpacity
                  key={league.id}
                  style={[
                    styles.filterChip,
                    selectedLeague === league.id && styles.selectedFilterChip,
                    { borderColor: league.color }
                  ]}
                  onPress={() => setSelectedLeague(league.id)}
                >
                  <View style={[
                    styles.filterDot,
                    { backgroundColor: league.color }
                  ]} />
                  <Text style={[
                    styles.filterText,
                    selectedLeague === league.id && styles.selectedFilterText
                  ]}>
                    {league.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </Animated.View>

      {/* Offline Banner */}
      {isOffline && (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineText}>You&apos;re offline • Showing cached data</Text>
        </View>
      )}

      {/* Fixtures List */}
      <Animated.ScrollView
        style={styles.fixturesList}
        contentContainerStyle={styles.fixturesListContent}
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
        {/* Favorite Matches */}
        {favoriteMatches.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>⭐ YOUR TEAMS</Text>
              <Text style={styles.sectionCount}>{favoriteMatches.length}</Text>
            </View>
            {favoriteMatches.map(renderMatch)}
          </View>
        )}

        {/* All Matches */}
        {otherMatches.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                {selectedDate.toDateString() === new Date().toDateString() 
                  ? "TODAY&apos;S MATCHES" 
                  : "MATCHES"}
              </Text>
              <Text style={styles.sectionCount}>{otherMatches.length}</Text>
            </View>
            {otherMatches.map(renderMatch)}
          </View>
        )}

        {/* Empty State */}
        {filteredFixtures.length === 0 && (
          <View style={styles.emptyState}>
            <Calendar color="#4A4A4A" size={48} strokeWidth={1} />
            <Text style={styles.emptyTitle}>No matches scheduled</Text>
            <Text style={styles.emptySubtitle}>
              Try selecting a different date or league
            </Text>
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
  dateScroll: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#2A2A2A",
  },
  dateScrollContent: {
    paddingHorizontal: 8,
    paddingVertical: 12,
    gap: 4,
  },
  dateItem: {
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    minWidth: 60,
  },
  selectedDateItem: {
    backgroundColor: "#00DC82",
  },
  todayDateItem: {
    backgroundColor: "#252525",
  },
  dayText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#8B8B8B",
    letterSpacing: 0.5,
  },
  selectedDayText: {
    color: "#000000",
  },
  todayDayText: {
    color: "#00DC82",
  },
  dayNumText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginVertical: 2,
  },
  selectedDayNumText: {
    color: "#000000",
  },
  todayDayNumText: {
    color: "#FFFFFF",
  },
  monthText: {
    fontSize: 9,
    fontWeight: "500",
    color: "#8B8B8B",
    letterSpacing: 0.5,
  },
  selectedMonthText: {
    color: "#000000",
  },
  todayMonthText: {
    color: "#00DC82",
  },
  filtersContainer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#2A2A2A",
    paddingVertical: 8,
  },
  filtersContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
  },
  selectedFilterChip: {
    backgroundColor: "rgba(0, 220, 130, 0.1)",
  },
  filterDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  filterText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#8B8B8B",
    letterSpacing: 0.5,
  },
  selectedFilterText: {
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
  fixturesList: {
    flex: 1,
  },
  fixturesListContent: {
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
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 6,
  },
  leagueDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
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
  finishedText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#4A4A4A",
    letterSpacing: 0.5,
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
  teamDetails: {
    flex: 1,
  },
  teamName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  teamShortName: {
    fontSize: 11,
    fontWeight: "500",
    color: "#8B8B8B",
    marginTop: 1,
  },
  scoreSection: {
    alignItems: "center",
    minWidth: 30,
  },
  score: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
  },
  liveScore: {
    color: "#00DC82",
  },
  vsText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#4A4A4A",
    letterSpacing: 0.5,
  },
  eventsRow: {
    flexDirection: "row",
    gap: 6,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#2A2A2A",
  },
  eventChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "#252525",
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 10,
  },
  eventIcon: {
    fontSize: 10,
  },
  eventMinute: {
    fontSize: 9,
    fontWeight: "600",
    color: "#8B8B8B",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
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