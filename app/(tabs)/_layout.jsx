import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { Platform, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import Colors from '../../constants/Colors';
import { useTheme } from '../../context/ThemeContext';

// Web: Render a horizontal top-nav bar instead of a bottom tab bar
function WebNavBar() {
  const router = useRouter();
  const pathname = usePathname();
  const { colors } = useTheme();

  const tabs = [
    { name: 'My Trips', path: '/(tabs)/mytrip', icon: 'location-sharp' },
    { name: 'Discover', path: '/(tabs)/discover', icon: 'globe-outline' },
    { name: 'Profile', path: '/(tabs)/profile', icon: 'person-circle-outline' },
  ];

  return (
    <View style={[styles.navBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
      <Text style={[styles.brand, { color: Colors.PRIMARY }]}>✈️ Itinerary AI</Text>
      <View style={styles.navLinks}>
        {tabs.map(tab => {
          const active = pathname.includes(tab.name.toLowerCase().replace(' ', ''));
          return (
            <TouchableOpacity
              key={tab.name}
              style={[styles.navLink, active && { borderBottomColor: Colors.PRIMARY, borderBottomWidth: 2 }]}
              onPress={() => router.push(tab.path)}
            >
              <Ionicons name={tab.icon} size={18} color={active ? Colors.PRIMARY : colors.icon} />
              <Text style={[styles.navLinkText, { color: active ? Colors.PRIMARY : colors.icon }]}>
                {tab.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export default function TabLayout() {
  const { colors } = useTheme();

  if (Platform.OS === 'web') {
    return (
      <View style={{ flex: 1 }}>
        <WebNavBar />
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarStyle: { display: 'none' }, // Hide native tab bar on web
          }}
        >
          <Tabs.Screen name="mytrip" />
          <Tabs.Screen name="discover" />
          <Tabs.Screen name="profile" />
        </Tabs>
      </View>
    );
  }

  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: Colors.PRIMARY,
      tabBarStyle: {
        paddingBottom: 8,
        height: 65,
        backgroundColor: colors.card,
        borderTopColor: colors.border,
      },
      tabBarLabelStyle: { fontFamily: 'outfit-medium', fontSize: 12 },
    }}>
      <Tabs.Screen name="mytrip"
        options={{
          tabBarLabel: 'My Trip',
          tabBarIcon: ({ color }) => <Ionicons name="location-sharp" size={24} color={color} />,
        }}
      />
      <Tabs.Screen name="discover"
        options={{
          tabBarLabel: 'Discover',
          tabBarIcon: ({ color }) => <Ionicons name="globe-outline" size={24} color={color} />,
        }}
      />
      <Tabs.Screen name="profile"
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color }) => <Ionicons name="person-circle-outline" size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderBottomWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 4,
    zIndex: 100,
  },
  brand: {
    fontSize: 20,
    fontFamily: 'outfit-bold',
    letterSpacing: 0.5,
  },
  navLinks: {
    flexDirection: 'row',
    gap: 8,
  },
  navLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  navLinkText: {
    fontFamily: 'outfit-medium',
    fontSize: 14,
  },
});