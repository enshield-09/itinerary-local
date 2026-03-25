import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useContext, useState, useEffect, useMemo } from 'react';
import { Platform, StyleSheet, Text, TextInput, TouchableOpacity, View, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../constants/Colors';
import { PopularPlaces } from '../../constants/PopularPlaces';
import { TripPackages } from '../../constants/Options';
import { CreateTripContext } from '../../context/CreateTripContext';
import { LinearGradient } from 'expo-linear-gradient';
import { auth, db } from '../../configs/FirebaseConfig';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { useTheme } from '../../context/ThemeContext';
import { getTopPadding } from '../../constants/webUtils';
import React from 'react';

const isWeb = Platform.OS === 'web';

const getPriceRange = (priceTier) => {
  switch (priceTier) {
    case 'Cheap': return '$800';
    case 'Moderate': return '$1,500';
    case 'High End':
    case 'Luxury': return '$3,500+';
    default: return '$1,000';
  }
};

const PackageCard = React.memo(({ item, index, colors, onPress }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <TouchableOpacity
      style={[styles.packageCard, { backgroundColor: colors.card, transform: [{ scale: hovered ? 1.02 : 1 }] }]}
      onPress={() => onPress(item)}
      activeOpacity={0.92}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Image source={item.image} style={styles.packageImage} contentFit="cover" transition={200} />
      {item.score > 0 && index < 3 && (
        <View style={styles.matchBadge}>
          <Ionicons name="heart" size={10} color="#fff" />
          <Text style={styles.matchText}>Top Match</Text>
        </View>
      )}
      <View style={styles.durationBadge}>
        <Text style={styles.durationText}>{item.duration}</Text>
      </View>
      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.88)']} style={styles.packageOverlay}>
        <Text style={styles.packageTitle}>{item.name}</Text>
        <Text style={styles.packageDesc} numberOfLines={2}>{item.desc}</Text>
        <View style={styles.tagRow}>
          {(item.tags || []).slice(0, 2).map((tag, i) => (
            <View key={i} style={styles.tagChip}><Text style={styles.tagText}>{tag}</Text></View>
          ))}
        </View>
        <View style={styles.packageFooter}>
          <View>
            <Text style={styles.priceFrom}>From</Text>
            <Text style={styles.packagePrice}>{getPriceRange(item.price)}</Text>
          </View>
          <View style={styles.bookBtn}>
            <Text style={styles.bookBtnText}>Plan Trip</Text>
            <Ionicons name="arrow-forward" size={14} color="white" />
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
});

const PlaceCard = React.memo(({ item, colors, onPress }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <TouchableOpacity
      style={[styles.placeCard, { transform: [{ scale: hovered ? 1.03 : 1 }] }]}
      onPress={() => onPress(item)}
      activeOpacity={0.88}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Image source={item.image} style={styles.placeImage} contentFit="cover" transition={200} />
      <View style={styles.placeOverlay}>
        <Text style={styles.placeName}>{item.name}</Text>
        <Text style={styles.placeDesc} numberOfLines={1}>{item.desc || item.description || ''}</Text>
      </View>
    </TouchableOpacity>
  );
});

export default function Discover() {
  const router = useRouter();
  const { setTripData } = useContext(CreateTripContext);
  const { colors, theme } = useTheme();

  const [loadingPrefs, setLoadingPrefs] = useState(true);
  const [userPreferences, setUserPreferences] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const categories = useMemo(() => ['All', 'Mountain', 'Beach', 'City', 'Adventure'], []);
  const [filteredPackages, setFilteredPackages] = useState(TripPackages);

  useEffect(() => { fetchUserPreferences(); }, []);
  useEffect(() => { filterPackages(); }, [selectedCategory, userPreferences, searchQuery]);

  const fetchUserPreferences = async () => {
    setLoadingPrefs(true);
    try {
      const user = auth.currentUser;
      if (!user) return;
      const q = query(collection(db, 'ItineraryApp'), where('userEmail', '==', user.email));
      const snapshot = await getDocs(q);
      const prefs = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        if (data.tripData) {
          try { const p = JSON.parse(data.tripData); if (p.budget) prefs.push(p.budget); } catch (e) { }
        }
      });
      setUserPreferences(prefs);
    } catch (e) { console.log(e); }
    finally { setLoadingPrefs(false); }
  };

  const filterPackages = () => {
    let result = TripPackages;
    if (selectedCategory !== 'All') result = result.filter(i => (i.tags || []).includes(selectedCategory));
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(i => i.name.toLowerCase().includes(q) || i.desc.toLowerCase().includes(q));
    }
    const scored = result.map(i => ({ ...i, score: userPreferences.some(p => (i.tags || []).includes(p)) ? 5 : 0 }));
    scored.sort((a, b) => b.score - a.score);
    setFilteredPackages(scored);
  };

  const handlePackagePress = (pkg) => {
    setTripData({ locationInfo: { name: pkg.name, coordinates: pkg.coordinates }, budget: pkg.budget });
    router.push('/create-trip/select-traveler');
  };

  const handleQuickSearch = () => {
    if (searchQuery) router.push({ pathname: '/create-trip/search-place', params: { query: searchQuery } });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={[styles.container, { paddingTop: getTopPadding(), maxWidth: isWeb ? 1200 : '100%', alignSelf: 'center', width: '100%' }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={styles.hero}>
          <LinearGradient
            colors={theme === 'dark' ? ['#1a2940', '#0d1a2e'] : ['#e0f2fe', '#f0f9ff']}
            style={styles.heroBg}
          />
          <Text style={[styles.heroTitle, { color: colors.text }]}>
            {userPreferences.length > 0 ? '✨ Curated For You' : 'Explore the World'}
          </Text>
          <Text style={[styles.heroSubtitle, { color: colors.icon }]}>
            AI-powered itineraries for unforgettable journeys
          </Text>

          {/* Search */}
          <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="search" size={20} color={colors.icon} />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Where do you want to go?"
              placeholderTextColor={colors.icon}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleQuickSearch}
              returnKeyType="search"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={handleQuickSearch} style={styles.searchBtn}>
                <Text style={styles.searchBtnText}>Generate Trip</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Category Pills */}
        <View style={styles.categoryRow}>
          {categories.map(cat => (
            <TouchableOpacity
              key={cat}
              style={[styles.pill, { backgroundColor: selectedCategory === cat ? Colors.PRIMARY : colors.card, borderColor: colors.border }]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[styles.pillText, { color: selectedCategory === cat ? '#fff' : colors.text }]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Package Cards */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {userPreferences.length > 0 ? 'Recommended For You ✨' : 'Popular Packages ✈️'}
            </Text>
            {userPreferences.length > 0 && (
              <View style={styles.aiBadge}><Ionicons name="sparkles" size={12} color={Colors.PRIMARY} /><Text style={styles.aiBadgeText}>AI Matched</Text></View>
            )}
          </View>

          {loadingPrefs ? (
            <ActivityIndicator size="small" color={Colors.PRIMARY} style={{ margin: 30 }} />
          ) : (
            <View style={styles.packageGrid}>
              {filteredPackages.map((item, index) => (
                <PackageCard key={item.id} item={item} index={index} colors={colors} onPress={handlePackagePress} />
              ))}
            </View>
          )}
        </View>

        {/* Popular Destinations */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Explore Destinations 🌍</Text>
          <View style={styles.placeGrid}>
            {PopularPlaces.map(item => (
              <PlaceCard key={item.id} item={item} colors={colors} onPress={() => {}} />
            ))}
          </View>
        </View>

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: isWeb ? 40 : 20,
    paddingBottom: 40,
  },
  hero: {
    position: 'relative',
    borderRadius: 24,
    overflow: 'hidden',
    padding: isWeb ? 48 : 28,
    marginBottom: 28,
    alignItems: 'center',
  },
  heroBg: {
    ...StyleSheet.absoluteFillObject,
  },
  heroTitle: {
    fontSize: isWeb ? 42 : 30,
    fontFamily: 'outfit-bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  heroSubtitle: {
    fontSize: isWeb ? 18 : 15,
    fontFamily: 'outfit',
    textAlign: 'center',
    marginBottom: 28,
    maxWidth: 500,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    width: '100%',
    maxWidth: 600,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    fontFamily: 'outfit',
  },
  searchBtn: {
    backgroundColor: Colors.PRIMARY,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    marginLeft: 8,
  },
  searchBtnText: { color: '#fff', fontFamily: 'outfit-medium', fontSize: 14 },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 28,
  },
  pill: {
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 24,
    borderWidth: 1,
  },
  pillText: { fontFamily: 'outfit-medium', fontSize: 13 },
  section: { marginBottom: 36 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: isWeb ? 24 : 20,
    fontFamily: 'outfit-bold',
  },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.PRIMARY + '20',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    gap: 5,
  },
  aiBadgeText: { fontFamily: 'outfit-medium', fontSize: 12, color: Colors.PRIMARY },
  packageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 18,
  },
  packageCard: {
    width: isWeb ? 'calc(33.33% - 12px)' : 300,
    minWidth: isWeb ? 280 : 300,
    height: 280,
    borderRadius: 18,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
    transitionProperty: 'transform',
    transitionDuration: '200ms',
  },
  packageImage: { width: '100%', height: '100%', position: 'absolute' },
  packageOverlay: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    padding: 18,
    paddingTop: 60,
  },
  durationBadge: {
    position: 'absolute', top: 14, right: 14,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 20,
  },
  durationText: { fontFamily: 'outfit-bold', fontSize: 12, color: Colors.PRIMARY },
  matchBadge: {
    position: 'absolute', top: 14, left: 14,
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 8, paddingVertical: 4,
    borderRadius: 12, gap: 4,
  },
  matchText: { fontFamily: 'outfit-bold', fontSize: 10, color: '#fff' },
  packageTitle: { fontFamily: 'outfit-bold', fontSize: 20, color: '#fff', marginBottom: 4 },
  packageDesc: { fontFamily: 'outfit', fontSize: 13, color: '#ddd', marginBottom: 8 },
  tagRow: { flexDirection: 'row', gap: 6, marginBottom: 12, flexWrap: 'wrap' },
  tagChip: { backgroundColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  tagText: { fontFamily: 'outfit', fontSize: 11, color: '#fff' },
  packageFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  priceFrom: { fontFamily: 'outfit', fontSize: 11, color: 'rgba(255,255,255,0.75)', marginBottom: 2 },
  packagePrice: { fontFamily: 'outfit-bold', fontSize: 18, color: '#FFD700' },
  bookBtn: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.PRIMARY,
    paddingHorizontal: 14, paddingVertical: 9,
    borderRadius: 12, gap: 6,
  },
  bookBtnText: { fontFamily: 'outfit-bold', color: '#fff', fontSize: 13 },
  placeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  placeCard: {
    width: isWeb ? 'calc(25% - 12px)' : '48%',
    minWidth: isWeb ? 200 : 160,
    height: 200,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    transitionProperty: 'transform',
    transitionDuration: '200ms',
  },
  placeImage: { width: '100%', height: '100%' },
  placeOverlay: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: 'rgba(0,0,0,0.55)',
    padding: 12,
  },
  placeName: { fontSize: 15, fontFamily: 'outfit-bold', color: '#fff' },
  placeDesc: { fontSize: 12, fontFamily: 'outfit', color: '#eee' },
});