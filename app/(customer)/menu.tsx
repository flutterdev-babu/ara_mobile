/**
 * Customer Menu / Side Drawer Screen
 * Converted from Flutter: lib/src/home/menu_screen.dart
 * - Profile header card
 * - Menu items: Profile, Rides, Saved Places, Wallet, etc.
 * - Logout
 */

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { useUser } from '../../context/UserContext';
import { Colors } from '../../constants/colors';

interface MenuItem {
  icon: string;
  title: string;
  subtitle?: string;
  onPress: () => void;
}

export default function MenuScreen() {
  const router = useRouter();
  const auth = useAuth();
  const user = useUser();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          user.clear();
          await auth.logout();
          router.replace('/auth/login');
        },
      },
    ]);
  };

  const menuItems: MenuItem[] = [
    { icon: '👤', title: 'Profile', subtitle: 'View & edit profile', onPress: () => router.push('/(customer)/profile') },
    { icon: '📋', title: 'My Rides', subtitle: 'Past and upcoming rides', onPress: () => router.push('/(customer)/rides') },
    // { icon: '❤️', title: 'Saved Places', subtitle: 'Home, Work and favourites', onPress: () => router.push('/(customer)/menu') }, // Use menu itself or create specific screen
    { icon: '💳', title: 'Wallet', subtitle: 'UPI, cards, wallet balance', onPress: () => router.push('/(customer)/wallet') },
    // { icon: '🏷️', title: 'Promotions', subtitle: 'Promos and referral rewards', onPress: () => {} },
    // { icon: '⭐', title: 'Ratings', subtitle: 'View reviews', onPress: () => router.push('/(customer)/ratings') },
    // { icon: '🛡️', title: 'Safety', subtitle: 'Emergency contacts, SOS', onPress: () => router.push('/(customer)/safety') },
    { icon: '🎧', title: 'Help & Support', subtitle: 'Report an issue, FAQs', onPress: () => {} },
    { icon: '⚙️', title: 'Settings', subtitle: 'Theme, notifications, language', onPress: () => {} },
    { icon: '🔔', title: 'Notifications', subtitle: 'Promo alerts, ride updates', onPress: () => {} },
    { icon: 'ℹ️', title: 'About ARA', onPress: () => {} },
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.closeIcon}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Menu</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <TouchableOpacity style={styles.profileCard} onPress={() => router.push('/(customer)/profile')} activeOpacity={0.8}>
          <View style={styles.profileAvatar}>
            <Text style={styles.profileAvatarText}>
              {user.displayName ? user.displayName[0].toUpperCase() : '👤'}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>
              {user.displayName || 'Customer'}
            </Text>
            <View style={styles.phoneBadge}>
              <Text style={styles.phoneText}>
                {user.phone || 'View profile'}
              </Text>
            </View>
          </View>
          <Text style={styles.profileArrow}>›</Text>
        </TouchableOpacity>

        {/* Menu Items */}
        {menuItems.map((item, idx) => (
          <TouchableOpacity
            key={idx}
            style={styles.menuItem}
            onPress={item.onPress}
            activeOpacity={0.7}
          >
            <View style={styles.menuAccentStrip} />
            <View style={styles.menuIconBg}>
              <Text style={styles.menuIcon}>{item.icon}</Text>
            </View>
            <View style={styles.menuTextCol}>
              <Text style={styles.menuTitle}>{item.title}</Text>
              {item.subtitle && (
                <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
              )}
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        ))}

        {/* Divider */}
        <View style={styles.divider} />

        {/* Logout */}
        <TouchableOpacity style={styles.logoutItem} onPress={handleLogout}>
          <Text style={styles.logoutIcon}>🚪</Text>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  closeIcon: {
    color: Colors.black,
    fontSize: 20,
    padding: 8,
  },
  headerTitle: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '600',
  },
  // Profile card
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 16,
    padding: 24,
    borderRadius: 24,
    backgroundColor: '#8B0000',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },
  profileAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  profileAvatarText: {
    color: Colors.black,
    fontSize: 28,
    fontWeight: '700',
  },
  profileInfo: {
    flex: 1,
    marginLeft: 20,
  },
  profileName: {
    color: Colors.black,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  phoneBadge: {
    alignSelf: 'flex-start',
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  phoneText: {
    color: Colors.black,
    fontSize: 13,
  },
  profileArrow: {
    color: Colors.black,
    fontSize: 20,
  },
  // Menu items
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    marginHorizontal: 16,
  },
  menuAccentStrip: {
    width: 4,
    height: 32,
    backgroundColor: '#8B0000',
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
    marginRight: 12,
  },
  menuIconBg: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(139, 0, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuIcon: {
    fontSize: 20,
  },
  menuTextCol: {
    flex: 1,
  },
  menuTitle: {
    color: Colors.black,
    fontSize: 16,
    fontWeight: '700',
  },
  menuSubtitle: {
    color: Colors.grey[700],
    fontSize: 13,
    marginTop: 2,
  },
  menuArrow: {
    color: Colors.grey[700],
    fontSize: 18,
    marginRight: 8,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.grey[100],
    marginHorizontal: 16,
    marginVertical: 16,
  },
  logoutItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 16,
  },
  logoutIcon: {
    fontSize: 20,
    marginRight: 16,
  },
  logoutText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
});
