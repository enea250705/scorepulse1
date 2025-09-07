import React, { useState, useCallback, useRef, useEffect } from "react";
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  StatusBar,
  ScrollView,
  Animated,
  TextInput,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowLeft, Search, X, Clock, TrendingUp, Star } from "lucide-react-native";
import { router } from "expo-router";

import { useSearch } from "@/hooks/useSearch";
import { useFavorites } from "@/stores/favoritesStore";

const SEARCH_CATEGORIES = ["ALL", "TEAMS", "PLAYERS", "LEAGUES", "MATCHES"] as const;
type SearchCategory = typeof SEARCH_CATEGORIES[number];

const RECENT_SEARCHES = [
  "Liverpool",
  "Mohamed Salah", 
  "Premier League",
  "Champions League",
  "Manchester United vs Arsenal"
];

const TRENDING_SEARCHES = [
  "Erling Haaland",
  "Real Madrid",
  "World Cup 2026",
  "Transfer News",
  "El Clasico"
];

const MOCK_SEARCH_RESULTS = {
  teams: [
    { id: "1", name: "Liverpool", league: "Premier League", country: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", type: "team" },
    { id: "2", name: "Liverpool FC Women", league: "WSL", country: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", type: "team" },
  ],
  players: [
    { id: "1", name: "Mohamed Salah", team: "Liverpool", position: "RW", type: "player" },
    { id: "2", name: "Sadio Mané", team: "Al Nassr", position: "LW", type: "player" },
  ],
  leagues: [
    { id: "1", name: "Premier League", country: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", type: "league" },
    { id: "2", name: "Champions League", country: "🇪🇺", type: "league" },
  ],
  matches: [
    { id: "1", homeTeam: "Liverpool", awayTeam: "Arsenal", date: "Today 15:30", type: "match" },
    { id: "2", homeTeam: "Liverpool", awayTeam: "Man City", date: "Tomorrow 17:30", type: "match" },
  ]
};

export default function SearchScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<SearchCategory>("ALL");
  const [showResults, setShowResults] = useState(false);
  const { data: searchResults } = useSearch(searchQuery);
  const { favoriteTeams, toggleFavoriteTeam } = useFavorites();
  const insets = useSafeAreaInsets();
  const searchInputRef = useRef<TextInput>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Focus search input on mount
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 100);

    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  const handleSearch = useCallback(async (query: string) => {
    setSearchQuery(query);
    if (query.length > 2) {
      setShowResults(true);
      // Search is handled by the hook automatically
    } else {
      setShowResults(false);
    }
  }, []);

  const clearSearch = () => {
    setSearchQuery("");
    setShowResults(false);
    searchInputRef.current?.focus();
  };

  const handleRecentSearch = (query: string) => {
    setSearchQuery(query);
    handleSearch(query);
  };

  const renderSearchResult = (result: any) => {
    const isFavorite = result.type === "team" && favoriteTeams.includes(result.id);
    
    return (
      <TouchableOpacity
        key={result.id}
        style={styles.resultItem}
        onPress={() => {
          if (result.type === "match") {
            router.push(`/match/${result.id}`);
          } else {
            // Handle other result types
            console.log("Selected:", result);
          }
        }}
        activeOpacity={0.7}
      >
        <View style={styles.resultIcon}>
          {result.type === "team" && <Text style={styles.iconText}>🏆</Text>}
          {result.type === "player" && <Text style={styles.iconText}>👤</Text>}
          {result.type === "league" && <Text style={styles.iconText}>🏟️</Text>}
          {result.type === "match" && <Text style={styles.iconText}>⚽</Text>}
        </View>
        
        <View style={styles.resultInfo}>
          <Text style={styles.resultName}>
            {result.name || (result.type === "match" ? `${result.homeTeam} vs ${result.awayTeam}` : "Unknown")}
          </Text>
          <Text style={styles.resultDetails}>
            {result.type === "team" && result.country && result.league && `${result.country} ${result.league}`}
            {result.type === "player" && result.team && result.position && `${result.team} • ${result.position}`}
            {result.type === "league" && result.country && `${result.country} League`}
            {result.type === "match" && result.date && result.date}
          </Text>
        </View>
        
        {result.type === "team" && (
          <TouchableOpacity
            style={styles.favoriteButton}
            onPress={() => toggleFavoriteTeam(result.id)}
          >
            <Star 
              color={isFavorite ? "#FFD700" : "#8B8B8B"} 
              size={20} 
              fill={isFavorite ? "#FFD700" : "transparent"} 
            />
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    );
  };

  const getFilteredResults = () => {
    if (!searchQuery || searchQuery.length < 3) return [];
    
    const results = [];
    
    if (activeCategory === "ALL" || activeCategory === "TEAMS") {
      results.push(...MOCK_SEARCH_RESULTS.teams);
    }
    if (activeCategory === "ALL" || activeCategory === "PLAYERS") {
      results.push(...MOCK_SEARCH_RESULTS.players);
    }
    if (activeCategory === "ALL" || activeCategory === "LEAGUES") {
      results.push(...MOCK_SEARCH_RESULTS.leagues);
    }
    if (activeCategory === "ALL" || activeCategory === "MATCHES") {
      results.push(...MOCK_SEARCH_RESULTS.matches);
    }
    
    return results.filter(item => {
      const searchText = searchQuery.toLowerCase();
      if ('name' in item && item.name) {
        return item.name.toLowerCase().includes(searchText);
      }
      if ('homeTeam' in item && 'awayTeam' in item && item.homeTeam && item.awayTeam) {
        return item.homeTeam.toLowerCase().includes(searchText) || 
               item.awayTeam.toLowerCase().includes(searchText);
      }
      return false;
    });
  };

  const filteredResults = getFilteredResults();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />
      
      {/* Header */}
      <Animated.View style={[styles.header, { paddingTop: insets.top, opacity: fadeAnim }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft color="#FFFFFF" size={24} />
          </TouchableOpacity>
          
          <View style={styles.searchContainer}>
            <Search color="#8B8B8B" size={20} strokeWidth={2} />
            <TextInput
              ref={searchInputRef}
              style={styles.searchInput}
              placeholder="Search teams, players, leagues..."
              placeholderTextColor="#8B8B8B"
              value={searchQuery}
              onChangeText={handleSearch}
              returnKeyType="search"
              autoCorrect={false}
              autoCapitalize="none"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
                <X color="#8B8B8B" size={20} strokeWidth={2} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Category Filters */}
        {showResults && (
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.categories}
            contentContainerStyle={styles.categoriesContent}
          >
            {SEARCH_CATEGORIES.map(category => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.categoryChip,
                  activeCategory === category && styles.activeCategoryChip
                ]}
                onPress={() => setActiveCategory(category)}
              >
                <Text style={[
                  styles.categoryText,
                  activeCategory === category && styles.activeCategoryText
                ]}>
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </Animated.View>

      {/* Content */}
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {!showResults ? (
          <ScrollView 
            style={styles.suggestions}
            contentContainerStyle={styles.suggestionsContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Recent Searches */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Clock color="#8B8B8B" size={16} />
                <Text style={styles.sectionTitle}>RECENT SEARCHES</Text>
              </View>
              {RECENT_SEARCHES.map((query, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.suggestionItem}
                  onPress={() => handleRecentSearch(query)}
                  activeOpacity={0.7}
                >
                  <Clock color="#4A4A4A" size={16} strokeWidth={1} />
                  <Text style={styles.suggestionText}>{query}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Trending Searches */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <TrendingUp color="#00DC82" size={16} />
                <Text style={styles.sectionTitle}>TRENDING</Text>
              </View>
              {TRENDING_SEARCHES.map((query, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.suggestionItem}
                  onPress={() => handleRecentSearch(query)}
                  activeOpacity={0.7}
                >
                  <TrendingUp color="#00DC82" size={16} strokeWidth={1} />
                  <Text style={[styles.suggestionText, styles.trendingText]}>{query}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        ) : (
          <ScrollView 
            style={styles.results}
            contentContainerStyle={styles.resultsContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {filteredResults.length === 0 ? (
              <View style={styles.emptyState}>
                <Search color="#4A4A4A" size={48} strokeWidth={1} />
                <Text style={styles.emptyTitle}>No results found</Text>
                <Text style={styles.emptySubtitle}>
                  Try searching for teams, players, or leagues
                </Text>
              </View>
            ) : (
              <>
                <View style={styles.resultsHeader}>
                  <Text style={styles.resultsCount}>
                    {filteredResults.length} result{filteredResults.length !== 1 ? 's' : ''} for &quot;{searchQuery}&quot;
                  </Text>
                </View>
                {filteredResults.map(renderSearchResult)}
              </>
            )}
          </ScrollView>
        )}
      </Animated.View>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  backButton: {
    padding: 4,
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#252525",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#FFFFFF",
    paddingVertical: 4,
  },
  clearButton: {
    padding: 4,
  },
  categories: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#2A2A2A",
  },
  categoriesContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: "#252525",
  },
  activeCategoryChip: {
    backgroundColor: "#00DC82",
  },
  categoryText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#8B8B8B",
    letterSpacing: 0.5,
  },
  activeCategoryText: {
    color: "#000000",
  },
  content: {
    flex: 1,
  },
  suggestions: {
    flex: 1,
  },
  suggestionsContent: {
    paddingVertical: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#8B8B8B",
    letterSpacing: 0.5,
  },
  suggestionItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  suggestionText: {
    fontSize: 14,
    color: "#FFFFFF",
    fontWeight: "500",
  },
  trendingText: {
    color: "#00DC82",
  },
  results: {
    flex: 1,
  },
  resultsContent: {
    paddingVertical: 16,
  },
  resultsHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  resultsCount: {
    fontSize: 12,
    color: "#8B8B8B",
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  resultItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    backgroundColor: "#1C1C1C",
    marginHorizontal: 8,
    marginVertical: 2,
    borderRadius: 8,
  },
  resultIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#252525",
    alignItems: "center",
    justifyContent: "center",
  },
  iconText: {
    fontSize: 16,
  },
  resultInfo: {
    flex: 1,
  },
  resultName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 2,
  },
  resultDetails: {
    fontSize: 12,
    color: "#8B8B8B",
  },
  favoriteButton: {
    padding: 8,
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
});