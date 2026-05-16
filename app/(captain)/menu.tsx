/**
 * Captain Menu Screen
 */

import React from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { useCaptain } from '../../context/CaptainContext';
import { Colors } from '../../constants/colors';

export default function CaptainMenuScreen() {
  const router = useRouter();
  const auth = useAuth();
  const captain = useCaptain();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout', style: 'destructive',
        onPress: async () => { captain.clear(); await auth.logout(); router.replace('/auth/login'); },
      },
    ]);
  };

  const menuItems = [
    // { icon: '👤', title: 'Profile', subtitle: 'View & edit profile', onPress: () => router.push('/(captain)/profile') },
    { icon: '📋', title: 'My Trips', subtitle: 'All ride history', onPress: () => router.push('/(captain)/trips') },
    { icon: '💰', title: 'Earnings', subtitle: 'Revenue & payouts', onPress: () => router.push('/(captain)/earnings') },
    // { icon: '⭐', title: 'Ratings', subtitle: 'Customer reviews', onPress: () => router.push('/(captain)/ratings') },
    // { icon: '🚘', title: 'Vehicle', subtitle: 'Vehicle details', onPress: () => router.push('/(captain)/vehicle') },
    // { icon: '📄', title: 'Documents', subtitle: 'KYC & license', onPress: () => router.push('/(captain)/documents') },
    // { icon: '📊', title: 'Analytics', subtitle: 'Performance stats' },
    { icon: '🎧', title: 'Help & Support', subtitle: 'Report issues, FAQs' },
    { icon: '⚙️', title: 'Settings', subtitle: 'Theme, notifications' },
    { icon: 'ℹ️', title: 'About ARA', subtitle: 'Terms & policies' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><Text style={styles.closeIcon}>✕</Text></TouchableOpacity>
        <Text style={styles.headerTitle}>Menu</Text>
        <View style={{ width: 32 }} />
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <TouchableOpacity style={styles.profileCard} activeOpacity={0.8} onPress={() => router.push('/(captain)/profile')}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{captain.displayName?.[0]?.toUpperCase() ?? '🚕'}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 16 }}>
            <Text style={styles.name}>{captain.displayName || 'Captain'}</Text>
            <Text style={styles.vehicle}>{captain.vehicleNumber || 'Vehicle'}</Text>
            <View style={styles.ratingRow}>
              <Text style={styles.ratingStar}>⭐</Text>
              <Text style={styles.ratingText}>{captain.rating.toFixed(1)}</Text>
            </View>
          </View>
          <View style={[styles.onlineBadge, captain.isOnline ? styles.onlineBadgeActive : styles.onlineBadgeInactive]}>
            <Text style={styles.onlineBadgeText}>{captain.isOnline ? 'Online' : 'Offline'}</Text>
          </View>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>

        {menuItems.map((item, idx) => (
          <TouchableOpacity key={idx} style={styles.menuItem} onPress={item.onPress} activeOpacity={0.7}>
            <View style={styles.menuAccent} />
            <View style={styles.menuIconBg}><Text style={styles.menuIcon}>{item.icon}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.menuTitle}>{item.title}</Text>
              {item.subtitle && <Text style={styles.menuSub}>{item.subtitle}</Text>}
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        ))}

        <View style={styles.divider} />
        <TouchableOpacity style={styles.logoutItem} onPress={handleLogout}>
          <Text style={styles.logoutIcon}>🚪</Text><Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 },
  closeIcon: { color: Colors.black, fontSize: 20, padding: 8 },
  headerTitle: { color: Colors.black, fontSize: 18, fontWeight: '600' },
  profileCard: {
    flexDirection: 'row', alignItems: 'center', margin: 16, padding: 24, borderRadius: 24,
    backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4,
    borderWidth: 1, borderColor: Colors.grey[200],
  },
  avatar: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(244,67,54,0.15)',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { color: Colors.primary, fontSize: 24, fontWeight: '700' },
  name: { color: Colors.black, fontSize: 20, fontWeight: '700' },
  vehicle: { color: Colors.grey[600], fontSize: 14, marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  ratingStar: { fontSize: 14, marginRight: 4 },
  ratingText: { color: '#FFC107', fontSize: 14, fontWeight: '700' },
  onlineBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, marginRight: 16 },
  onlineBadgeActive: { backgroundColor: 'rgba(244,67,54,0.1)' },
  onlineBadgeInactive: { backgroundColor: 'rgba(244,67,54,0.2)' },
  onlineBadgeText: { color: Colors.white, fontSize: 12, fontWeight: '700' },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, marginHorizontal: 16 },
  menuAccent: { width: 4, height: 32, backgroundColor: Colors.primary, borderTopRightRadius: 4, borderBottomRightRadius: 4, marginRight: 12 },
  menuIconBg: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(244,67,54,0.08)', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  menuIcon: { fontSize: 20 },
  menuTitle: { color: Colors.black, fontSize: 16, fontWeight: '700' },
  menuSub: { color: Colors.grey[700], fontSize: 13, marginTop: 2 },
  menuArrow: { color: Colors.grey[700], fontSize: 38, marginRight: 2 },
  divider: { height: 1, backgroundColor: Colors.grey[100], marginHorizontal: 16, marginVertical: 16 },
  logoutItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 28, paddingVertical: 12 },
  logoutIcon: { fontSize: 20, marginRight: 16 },
  logoutText: { color: Colors.primary, fontSize: 16, fontWeight: '600' },
});
