/**
 * Captain Earnings Screen
 * Converted from Flutter: lib/src/captain/captain_earnings_screen.dart
 */

import React, { useEffect } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useCaptain } from '../../context/CaptainContext';
import { Colors } from '../../constants/colors';

export default function EarningsScreen() {
  const router = useRouter();
  const captain = useCaptain();

  useEffect(() => { 
    captain.fetchEarnings().catch(e => Alert.alert('Error', e.message || 'Failed to fetch earnings'));
  }, []);

  const earnings = captain.earnings;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Earnings</Text>
        <View style={{ width: 48 }} />
      </View>

      {captain.isLoading && !earnings ? (
        <View style={styles.loading}><ActivityIndicator color={Colors.primary} size="large" /></View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {/* Total Earnings */}
          <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>Total Earnings</Text>
            <Text style={styles.totalValue}>₹{earnings?.total ?? 0}</Text>
            <Text style={styles.totalSub}>{captain.dashboard?.rides?.completed ?? 0} rides completed</Text>
          </View>

          {/* Period breakdown */}
          <View style={styles.periodRow}>
            {[
              { label: 'Today', value: earnings?.todayEarnings ?? 0 },
              { label: 'This Week', value: earnings?.weekEarnings ?? 0 },
              { label: 'This Month', value: earnings?.monthEarnings ?? 0 },
            ].map((item, idx) => (
              <View key={idx} style={styles.periodCard}>
                <Text style={styles.periodLabel}>{item.label}</Text>
                <Text style={styles.periodValue}>₹{item.value}</Text>
              </View>
            ))}
          </View>

          {/* Stats */}
          <View style={styles.statsGrid}>
            {[
              { icon: '🚗', label: 'Total Rides', value: captain.dashboard?.rides?.total ?? 0 },
              { icon: '⭐', label: 'Avg Rating', value: captain.dashboard?.status?.rating?.toFixed(1) ?? captain.rating.toFixed(1) },
              { icon: '📏', label: 'Total KM', value: `${earnings?.totalKm ?? 0} km` },
              { icon: '⏱️', label: 'Online Hours', value: `${captain.dashboard?.status?.onlineHours ?? 0}h` },
            ].map((stat, idx) => (
              <View key={idx} style={styles.statCard}>
                <Text style={styles.statIcon}>{stat.icon}</Text>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>

          {/* Bonus info */}
          <View style={styles.bonusCard}>
            <Text style={styles.bonusTitle}>💎 Daily Bonus</Text>
            <Text style={styles.bonusText}>
              Complete 10 rides today to earn ₹200 bonus!
            </Text>
            <View style={styles.bonusProgress}>
              <View style={[styles.bonusProgressBar, { width: `${Math.min((earnings?.todayRides ?? 0) / 10 * 100, 100)}%` }]} />
            </View>
            <Text style={styles.bonusCount}>
              {captain.dashboard?.rides?.today ?? 0}/10 rides
            </Text>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 12 },
  backBtn: { width: 48, height: 48, justifyContent: 'center', alignItems: 'center' },
  backIcon: { color: Colors.black, fontSize: 24 },
  headerTitle: { flex: 1, color: Colors.black, fontSize: 18, fontWeight: '700', textAlign: 'center' },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 16 },
  // Total
  totalCard: {
    backgroundColor: '#8B0000', borderRadius: 24, padding: 32, alignItems: 'center', marginBottom: 20,
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 10,
  },
  totalLabel: { color: 'rgba(0,0,0,0.7)', fontSize: 14, fontWeight: '600' },
  totalValue: { color: Colors.black, fontSize: 48, fontWeight: '900', marginVertical: 8 },
  totalSub: { color: 'rgba(0,0,0,0.6)', fontSize: 14 },
  // Periods
  periodRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  periodCard: { flex: 1, backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, borderRadius: 16, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: Colors.grey[200] },
  periodLabel: { color: Colors.grey[700], fontSize: 12, fontWeight: '600', marginBottom: 6 },
  periodValue: { color: Colors.black, fontSize: 20, fontWeight: '900' },
  // Stats
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  statCard: { width: '48%', backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, borderRadius: 16, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: Colors.grey[200] },
  statIcon: { fontSize: 24, marginBottom: 6 },
  statValue: { color: Colors.black, fontSize: 18, fontWeight: '900' },
  statLabel: { color: Colors.grey[700], fontSize: 12, fontWeight: '600', marginTop: 4 },
  // Bonus
  bonusCard: {
    backgroundColor: 'rgba(255, 193, 7, 0.08)', borderRadius: 20, padding: 20,
    borderWidth: 1, borderColor: 'rgba(255, 193, 7, 0.2)',
  },
  bonusTitle: { color: '#FFC107', fontSize: 16, fontWeight: '700', marginBottom: 8 },
  bonusText: { color: Colors.grey[600], fontSize: 14, marginBottom: 12 },
  bonusProgress: { height: 8, backgroundColor: Colors.grey[100], borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
  bonusProgressBar: { height: 8, backgroundColor: '#FFC107', borderRadius: 4 },
  bonusCount: { color: Colors.grey[600], fontSize: 13, fontWeight: '600' },
});
