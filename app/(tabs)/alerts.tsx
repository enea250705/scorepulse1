import React, { useState, useCallback, useRef } from "react";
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
import { Bell, Settings, Plus, Trash2, Clock, Target, TrendingUp } from "lucide-react-native";


import { useAlerts } from "@/stores/alertsStore";
import { useOffline } from "@/providers/OfflineProvider";

const ALERT_TYPES = [
  { id: "goals", name: "Goals", icon: "⚽", color: "#00DC82" },
  { id: "cards", name: "Cards", icon: "🟨", color: "#FFD700" },
  { id: "kickoff", name: "Kickoff", icon: "⏰", color: "#007AFF" },
  { id: "fulltime", name: "Full Time", icon: "🏁", color: "#8B8B8B" },
  { id: "var", name: "VAR", icon: "📺", color: "#FF3B30" },
  { id: "substitutions", name: "Subs", icon: "🔄", color: "#FFD700" },
];

const MOCK_NEWS = [
  {
    id: "1",
    title: "Liverpool sign new midfielder from Bayern Munich",
    summary: "The Reds complete a £45m deal for the German international",
    time: "2 hours ago",
    category: "TRANSFER",
    team: "Liverpool",
    priority: "high"
  },
  {
    id: "2", 
    title: "Haaland injury update ahead of Manchester derby",
    summary: "City striker expected to be fit for weekend clash",
    time: "4 hours ago",
    category: "INJURY",
    team: "Man City",
    priority: "medium"
  },
  {
    id: "3",
    title: "Champions League draw: Liverpool face Real Madrid",
    summary: "Quarter-final ties confirmed for European competition",
    time: "6 hours ago",
    category: "DRAW",
    team: "Liverpool",
    priority: "high"
  },
  {
    id: "4",
    title: "Arsenal extend Saka contract until 2028",
    summary: "Young winger commits long-term future to the Gunners",
    time: "8 hours ago",
    category: "CONTRACT",
    team: "Arsenal", 
    priority: "low"
  },
  {
    id: "5",
    title: "VAR controversy in El Clasico sparks debate",
    summary: "Referee decisions under scrutiny after heated encounter",
    time: "12 hours ago",
    category: "CONTROVERSY",
    team: "Barcelona",
    priority: "medium"
  }
];

const MOCK_CUSTOM_ALERTS = [
  {
    id: "1",
    type: "player",
    target: "Mohamed Salah",
    team: "Liverpool",
    condition: "scores a goal",
    enabled: true,
    created: "2 days ago"
  },
  {
    id: "2", 
    type: "team",
    target: "Liverpool",
    team: "Liverpool",
    condition: "match starts",
    enabled: true,
    created: "1 week ago"
  },
  {
    id: "3",
    type: "player",
    target: "Erling Haaland", 
    team: "Man City",
    condition: "gets a yellow card",
    enabled: false,
    created: "3 days ago"
  }
];

export default function AlertsScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [globalAlertsEnabled, setGlobalAlertsEnabled] = useState(true);
  const alertsStore = useAlerts();
  const { isOffline } = useOffline();
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new Animated.Value(0)).current;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    // Simulate refresh
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  }, []);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "TRANSFER": return "#00DC82";
      case "INJURY": return "#FF3B30";
      case "DRAW": return "#007AFF";
      case "CONTRACT": return "#FFD700";
      case "CONTROVERSY": return "#FF6B35";
      default: return "#8B8B8B";
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case "high": return { icon: TrendingUp, color: "#FF3B30" };
      case "medium": return { icon: Target, color: "#FFD700" };
      case "low": return { icon: Clock, color: "#8B8B8B" };
      default: return { icon: Clock, color: "#8B8B8B" };
    }
  };

  const renderNewsItem = (news: typeof MOCK_NEWS[0]) => {
    const priority = getPriorityIcon(news.priority);
    const PriorityIcon = priority.icon;
    
    return (
      <TouchableOpacity key={news.id} style={styles.newsCard} activeOpacity={0.7}>
        <View style={styles.newsHeader}>
          <View style={styles.newsCategory}>
            <View style={[
              styles.categoryDot,
              { backgroundColor: getCategoryColor(news.category) }
            ]} />
            <Text style={styles.categoryText}>{news.category}</Text>
          </View>
          
          <View style={styles.newsPriority}>
            <PriorityIcon color={priority.color} size={12} strokeWidth={2} />
            <Text style={styles.timeText}>{news.time}</Text>
          </View>
        </View>
        
        <Text style={styles.newsTitle} numberOfLines={2}>
          {news.title}
        </Text>
        
        <Text style={styles.newsSummary} numberOfLines={2}>
          {news.summary}
        </Text>
        
        <View style={styles.newsFooter}>
          <View style={styles.teamBadge}>
            <Text style={styles.teamBadgeText}>
              {news.team.slice(0, 3).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.teamName}>{news.team}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderCustomAlert = (alert: typeof MOCK_CUSTOM_ALERTS[0]) => (
    <View key={alert.id} style={styles.alertCard}>
      <View style={styles.alertHeader}>
        <View style={styles.alertInfo}>
          <View style={styles.alertIcon}>
            {alert.type === "player" ? (
              <Text style={styles.alertIconText}>👤</Text>
            ) : (
              <Text style={styles.alertIconText}>🏆</Text>
            )}
          </View>
          <View style={styles.alertDetails}>
            <Text style={styles.alertTarget}>{alert.target}</Text>
            <Text style={styles.alertCondition}>{alert.condition}</Text>
            <Text style={styles.alertCreated}>Created {alert.created}</Text>
          </View>
        </View>
        
        <View style={styles.alertActions}>
          <Switch
            value={alert.enabled}
            onValueChange={() => {}}
            trackColor={{ false: "#2A2A2A", true: "#00DC82" }}
            thumbColor={alert.enabled ? "#FFFFFF" : "#8B8B8B"}
            style={styles.alertSwitch}
          />
          <TouchableOpacity style={styles.deleteButton}>
            <Trash2 color="#FF3B30" size={16} strokeWidth={2} />
          </TouchableOpacity>
        </View>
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
          <Text style={styles.headerTitle}>NEWS & ALERTS</Text>
          
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.iconButton}>
              <Plus color="#FFFFFF" size={20} strokeWidth={2} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton}>
              <Settings color="#FFFFFF" size={20} strokeWidth={2} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Global Alerts Toggle */}
        <View style={styles.globalToggle}>
          <View style={styles.toggleInfo}>
            <Bell color={globalAlertsEnabled ? "#00DC82" : "#8B8B8B"} size={16} />
            <Text style={styles.toggleLabel}>Push Notifications</Text>
          </View>
          <Switch
            value={globalAlertsEnabled}
            onValueChange={setGlobalAlertsEnabled}
            trackColor={{ false: "#2A2A2A", true: "#00DC82" }}
            thumbColor={globalAlertsEnabled ? "#FFFFFF" : "#8B8B8B"}
          />
        </View>

        {/* Quick Alert Types */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.alertTypes}
          contentContainerStyle={styles.alertTypesContent}
        >
          {ALERT_TYPES.map(alertType => (
            <TouchableOpacity
              key={alertType.id}
              style={[
                styles.alertTypeChip,
                alertsStore.globalAlerts.find(a => a.id === alertType.id)?.enabled && styles.activeAlertTypeChip,
                { borderColor: alertType.color }
              ]}
              onPress={() => {
                const currentAlert = alertsStore.globalAlerts.find(a => a.id === alertType.id);
                alertsStore.updateGlobalAlert(alertType.id, !currentAlert?.enabled);
              }}
            >
              <Text style={styles.alertTypeIcon}>{alertType.icon}</Text>
              <Text style={[
                styles.alertTypeName,
                alertsStore.globalAlerts.find(a => a.id === alertType.id)?.enabled && styles.activeAlertTypeName
              ]}>
                {alertType.name}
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
        {/* Latest News */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>📰 LATEST NEWS</Text>
            <Text style={styles.sectionCount}>{MOCK_NEWS.length}</Text>
          </View>
          {MOCK_NEWS.map(renderNewsItem)}
        </View>

        {/* Custom Alerts */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🔔 YOUR ALERTS</Text>
            <Text style={styles.sectionCount}>{MOCK_CUSTOM_ALERTS.length}</Text>
          </View>
          
          {MOCK_CUSTOM_ALERTS.length === 0 ? (
            <View style={styles.emptyState}>
              <Bell color="#4A4A4A" size={48} strokeWidth={1} />
              <Text style={styles.emptyTitle}>No custom alerts</Text>
              <Text style={styles.emptySubtitle}>
                Create personalized alerts for your favorite teams and players
              </Text>
              <TouchableOpacity style={styles.addButton}>
                <Plus color="#00DC82" size={20} />
                <Text style={styles.addButtonText}>Create Alert</Text>
              </TouchableOpacity>
            </View>
          ) : (
            MOCK_CUSTOM_ALERTS.map(renderCustomAlert)
          )}
        </View>

        {/* Alert Statistics */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>📊 ALERT STATS</Text>
          </View>
          
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>127</Text>
              <Text style={styles.statLabel}>THIS WEEK</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>1,284</Text>
              <Text style={styles.statLabel}>THIS MONTH</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>8</Text>
              <Text style={styles.statLabel}>ACTIVE RULES</Text>
            </View>
          </View>
        </View>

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
  globalToggle: {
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
  alertTypes: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#2A2A2A",
  },
  alertTypesContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  alertTypeChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
  },
  activeAlertTypeChip: {
    backgroundColor: "rgba(0, 220, 130, 0.1)",
  },
  alertTypeIcon: {
    fontSize: 14,
  },
  alertTypeName: {
    fontSize: 12,
    fontWeight: "600",
    color: "#8B8B8B",
    letterSpacing: 0.5,
  },
  activeAlertTypeName: {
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
  newsCard: {
    backgroundColor: "#1C1C1C",
    marginHorizontal: 8,
    marginVertical: 4,
    borderRadius: 12,
    padding: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#2A2A2A",
  },
  newsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  newsCategory: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#8B8B8B",
    letterSpacing: 0.5,
  },
  newsPriority: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  timeText: {
    fontSize: 11,
    color: "#8B8B8B",
    fontWeight: "500",
  },
  newsTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFFFFF",
    lineHeight: 22,
    marginBottom: 8,
  },
  newsSummary: {
    fontSize: 13,
    color: "#8B8B8B",
    lineHeight: 18,
    marginBottom: 12,
  },
  newsFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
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
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  alertCard: {
    backgroundColor: "#1C1C1C",
    marginHorizontal: 8,
    marginVertical: 4,
    borderRadius: 12,
    padding: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#2A2A2A",
  },
  alertHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  alertInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  alertIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#252525",
    alignItems: "center",
    justifyContent: "center",
  },
  alertIconText: {
    fontSize: 16,
  },
  alertDetails: {
    flex: 1,
  },
  alertTarget: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 2,
  },
  alertCondition: {
    fontSize: 12,
    color: "#8B8B8B",
    marginBottom: 2,
  },
  alertCreated: {
    fontSize: 10,
    color: "#4A4A4A",
  },
  alertActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  alertSwitch: {
    transform: [{ scale: 0.8 }],
  },
  deleteButton: {
    padding: 4,
  },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: 8,
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#1C1C1C",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#2A2A2A",
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#00DC82",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#8B8B8B",
    letterSpacing: 0.5,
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