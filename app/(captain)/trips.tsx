/**
 * Captain Trips History Screen
 */

import React, { useEffect } from 'react';
import {
  View, Text, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useCaptain } from '../../context/CaptainContext';
import { Colors } from '../../constants/colors';
import { RideModel, rideStatusDisplayName, rideFareString, RideStatus } from '../../types/ride.types';

export default function TripsScreen() {
  const router = useRouter();
  const captain = useCaptain();

  useEffect(() => { 
    captain.fetchRides().catch(e => Alert.alert('Error', e.message || 'Failed to fetch trips'));
  }, []);

  const statusColor = (s: RideStatus) =>
    s === RideStatus.COMPLETED ? '#28a745' : s === RideStatus.CANCELLED ? Colors.primary : Colors.blue;

  const renderRide = ({ item }: { item: RideModel }) => (
    <TouchableOpacity 
      style={styles.rideCard}
      activeOpacity={0.7}
      onPress={() => router.push({ pathname: '/(captain)/trip-details', params: { id: item.id } })}
    >
      <View style={styles.rideHeader}>
        <Text style={styles.rideDate}>
          {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '---'}
        </Text>
        <View style={[styles.statusChip, { backgroundColor: statusColor(item.status) + '20' }]}>
          <Text style={[styles.statusText, { color: statusColor(item.status) }]}>
            {rideStatusDisplayName(item.status)}
          </Text>
        </View>
      </View>
      <View style={styles.rideRoute}>
        <Text style={styles.ridePickup} numberOfLines={1}>📍 {item.pickupAddress}</Text>
        <Text style={styles.rideDrop} numberOfLines={1}>🏁 {item.dropAddress}</Text>
      </View>
      <View style={styles.rideFooter}>
        <Text style={styles.rideDistance}>{item.distanceKm.toFixed(1)} km</Text>
        <Text style={styles.rideFare}>{rideFareString(item)}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Trips</Text>
        <View style={{ width: 48 }} />
      </View>

      {captain.isLoading && captain.riderRides.length === 0 ? (
        <View style={styles.loading}><ActivityIndicator color={Colors.primary} size="large" /></View>
      ) : (
        <FlatList
          data={captain.riderRides}
          keyExtractor={(item) => item.id}
          renderItem={renderRide}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>📋</Text>
              <Text style={styles.emptyTitle}>No trips yet</Text>
              <Text style={styles.emptyText}>Your completed rides will appear here</Text>
            </View>
          }
        />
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
  listContent: { padding: 16 },
  rideCard: {
    backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, borderRadius: 16, padding: 16, marginBottom: 10,
    borderWidth: 1, borderColor: Colors.grey[200],
  },
  rideHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  rideDate: { color: Colors.grey[600], fontSize: 13 },
  statusChip: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
  statusText: { fontSize: 12, fontWeight: '700' },
  rideRoute: { marginBottom: 10 },
  ridePickup: { color: Colors.grey[600], fontSize: 14, marginBottom: 4 },
  rideDrop: { color: Colors.grey[600], fontSize: 14 },
  rideFooter: { flexDirection: 'row', justifyContent: 'space-between' },
  rideDistance: { color: Colors.grey[700], fontSize: 14 },
  rideFare: { color: Colors.black, fontSize: 18, fontWeight: '900' },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { color: Colors.black, fontSize: 20, fontWeight: '700', marginBottom: 8 },
  emptyText: { color: Colors.grey[700], fontSize: 15 },
});
