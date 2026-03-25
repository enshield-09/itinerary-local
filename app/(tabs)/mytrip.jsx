import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Platform, StyleSheet } from 'react-native';
import { collection, deleteDoc, doc, getDocs, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import StartNewTripCard from '../../components/MyTrips/StartNewTripCard';
import UserTripList from '../../components/MyTrips/UserTripList';
import { auth, db } from '../../configs/FirebaseConfig';
import Colors from '../../constants/Colors';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';
import { getTopPadding, webAlert } from '../../constants/webUtils';

const isWeb = Platform.OS === 'web';

export default function MyTrip() {
  const router = useRouter();
  const { colors } = useTheme();
  const [userTrips, setUserTrips] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => { GetMyTrips(); }, []);

  const GetMyTrips = async () => {
    setLoading(true);
    setUserTrips([]);
    try {
      const user = auth.currentUser;
      if (!user) return;
      const q = query(collection(db, 'ItineraryApp'), where('userEmail', '==', user.email));
      const snapshot = await getDocs(q);
      const data = [];
      snapshot.forEach(doc => data.push({ id: doc.id, ...doc.data() }));
      setUserTrips(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleDeleteTrip = (tripId) => {
    webAlert('Delete Trip', 'Are you sure you want to delete this trip?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            await deleteDoc(doc(db, 'ItineraryApp', tripId));
            setUserTrips(prev => prev.filter(t => t.id !== tripId));
          } catch (e) {
            console.error(e);
          }
        }
      }
    ]);
  };

  const filteredTrips = userTrips.filter(trip => {
    try {
      const td = typeof trip.tripData === 'string' ? JSON.parse(trip.tripData) : trip.tripData;
      return (td?.locationInfo?.name || '').toLowerCase().includes(searchQuery.toLowerCase());
    } catch { return true; }
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={[styles.container, { paddingTop: getTopPadding(), maxWidth: isWeb ? 1200 : '100%', alignSelf: 'center', width: '100%' }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: colors.text }]}>My Trips</Text>
            <Text style={[styles.subtitle, { color: colors.icon }]}>
              {userTrips.length > 0 ? `${userTrips.length} trip${userTrips.length > 1 ? 's' : ''} saved` : 'No trips yet'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.newTripBtn}
            onPress={() => router.push('/create-trip/search-place')}
          >
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.newTripText}>New Trip</Text>
          </TouchableOpacity>
        </View>

        {/* Search */}
        {userTrips.length > 0 && (
          <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="search" size={18} color={colors.icon} />
            <TextInput
              placeholder="Search your trips..."
              placeholderTextColor={colors.icon}
              style={[styles.searchInput, { color: colors.text }]}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        )}

        {/* Content */}
        {loading ? (
          <ActivityIndicator size="large" color={Colors.PRIMARY} style={{ marginTop: 80 }} />
        ) : userTrips.length === 0 ? (
          <StartNewTripCard />
        ) : (
          <View style={styles.tripsGrid}>
            {filteredTrips.length === 0 ? (
              <View style={styles.emptySearch}>
                <Ionicons name="search-outline" size={40} color={colors.icon} />
                <Text style={[styles.emptyText, { color: colors.icon }]}>No trips match "{searchQuery}"</Text>
              </View>
            ) : (
              <UserTripList
                userTrips={filteredTrips}
                onDeleteTrip={handleDeleteTrip}
                refreshing={refreshing}
                onRefresh={GetMyTrips}
              />
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: isWeb ? 40 : 20,
    paddingBottom: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: isWeb ? 38 : 32,
    fontFamily: 'outfit-bold',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'outfit',
    marginTop: 4,
  },
  newTripBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.PRIMARY,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
    gap: 8,
    shadowColor: Colors.PRIMARY,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  newTripText: {
    color: '#fff',
    fontFamily: 'outfit-bold',
    fontSize: 15,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 24,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'outfit',
    fontSize: 15,
  },
  tripsGrid: {
    flex: 1,
  },
  emptySearch: {
    alignItems: 'center',
    marginTop: 60,
    gap: 12,
  },
  emptyText: {
    fontFamily: 'outfit-medium',
    fontSize: 16,
  },
});
