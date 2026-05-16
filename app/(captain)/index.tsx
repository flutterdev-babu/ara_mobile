/**
 * Captain Home / Dashboard Screen
 * Converted from Flutter: lib/src/captain/captain_home_screen.dart
 * - Online/Offline toggle with animated switch
 * - Dashboard stats (today's earnings, rides, rating)
 * - Available ride requests
 * - Active ride card
 * - Menu access
 */

import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { useCaptain } from '../../context/CaptainContext';
import { Colors } from '../../constants/colors';
import { rideStatusDisplayName } from '../../types/ride.types';

export default function CaptainHomeScreen() {
  const router = useRouter();
  const auth = useAuth();
  const captain = useCaptain();

  useEffect(() => {
    captain.fetchProfile();
    captain.fetchDashboard();
    captain.fetchRides();
  }, []);

  const handleToggleOnline = async () => {
    // Pass mock coordinates if going online (lat: 12.9716, lng: 77.5946 from docs)
    const lat = 12.9716;
    const lng = 77.5946;
    const success = await captain.toggleOnlineStatus(lat, lng);
    if (!success) {
      Alert.alert('Error', captain.error || 'Failed to update status');
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          captain.clear();
          await auth.logout();
          router.replace('/auth/login');
        },
      },
    ]);
  };

  const isPartner = auth.selectedRole === 'PARTNER';
  const roleLabel = isPartner ? 'Partner' : 'Rider';
  const firstName = captain.displayName ? captain.displayName.split(' ')[0] : (isPartner ? 'Partner' : 'Rider');

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.header, captain.isOnline ? styles.headerOnline : styles.headerOffline]}>
          <View style={styles.headerRow}>
            <TouchableOpacity style={styles.menuButton} onPress={() => router.push('/(captain)/menu')}>
              <Text style={styles.menuIcon}>☰</Text>
            </TouchableOpacity>
            <View style={styles.headerTextCol}>
              <Text style={styles.welcomeText}>Welcome back, {firstName} ({roleLabel})</Text>
              <Text style={styles.statusText}>
                {captain.isOnline ? '🟢 You are Online' : '🔴 You are Offline'}
              </Text>
            </View>
            <Image
              source={require('../../assets/images/ara_captain_logo.jpg')}
              style={styles.headerLogo}
            />
          </View>
        </View>

        {/* Online Toggle */}
        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[styles.toggleButton, captain.isOnline ? styles.toggleOnline : styles.toggleOffline]}
            onPress={captain.isLoading ? undefined : handleToggleOnline}
            activeOpacity={0.8}
          >
            {captain.isLoading ? (
              <ActivityIndicator color={Colors.white} size="small" />
            ) : (
              <>
                <View style={[styles.toggleIndicator, captain.isOnline && styles.toggleIndicatorActive]} />
                <Text style={styles.toggleText}>
                  {captain.isOnline ? 'GO OFFLINE' : 'GO ONLINE'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>💰</Text>
            <Text style={styles.statValue}>₹{captain.dashboard?.earnings?.todayEarnings ?? 0}</Text>
            <Text style={styles.statLabel}>{isPartner ? 'Fleet Earnings' : 'Earnings'}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>🚗</Text>
            <Text style={styles.statValue}>{captain.dashboard?.rides?.today ?? 0}</Text>
            <Text style={styles.statLabel}>Rides Today</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>⭐</Text>
            <Text style={styles.statValue}>{captain.dashboard?.status?.rating?.toFixed(1) ?? captain.rating.toFixed(1)}</Text>
            <Text style={styles.statLabel}>Rating</Text>
          </View>
        </View>

        {/* Active Ride */}
        {captain.currentRide && (
          <TouchableOpacity
            style={styles.activeRideCard}
            onPress={() => router.push('/(captain)/active-ride')}
            activeOpacity={0.7}
          >
            <View style={styles.activeRideHeader}>
              <View style={styles.activeDot} />
              <Text style={styles.activeRideTitle}>Active Ride</Text>
              <Text style={styles.activeRideStatus}>
                {rideStatusDisplayName(captain.currentRide.status)}
              </Text>
            </View>
            <View style={styles.activeRideBody}>
              <View style={styles.activeRideRoute}>
                <View style={styles.routeRow}>
                  <View style={[styles.routeDot, { backgroundColor: Colors.green }]} />
                  <Text style={styles.routeText} numberOfLines={1}>
                    {captain.currentRide.pickupAddress}
                  </Text>
                </View>
                <View style={styles.routeConnector} />
                <View style={styles.routeRow}>
                  <View style={[styles.routeDot, { backgroundColor: Colors.primary }]} />
                  <Text style={styles.routeText} numberOfLines={1}>
                    {captain.currentRide.dropAddress}
                  </Text>
                </View>
              </View>
              <Text style={styles.activeRideFare}>
                ₹{captain.currentRide.totalFare ?? '---'}
              </Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Available Rides */}
        {captain.isOnline && captain.availableRides.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              🔔 New Ride Requests ({captain.availableRides.length})
            </Text>
            {captain.availableRides.map((ride) => (
              <TouchableOpacity
                key={ride.id}
                style={styles.rideRequestCard}
                onPress={() => router.push({
                  pathname: '/(captain)/ride-request',
                  params: { rideId: ride.id },
                })}
                activeOpacity={0.7}
              >
                <View style={styles.rideRequestTop}>
                  <Text style={styles.rideDistance}>
                    📏 {ride.distanceKm.toFixed(1)} km
                  </Text>
                  <Text style={styles.rideFare}>
                    ₹{ride.totalFare ?? Math.round(ride.distanceKm * 12)}
                  </Text>
                </View>
                <View style={styles.rideRequestRoute}>
                  <Text style={styles.ridePickup} numberOfLines={1}>
                    📍 {ride.pickupAddress}
                  </Text>
                  <Text style={styles.rideDrop} numberOfLines={1}>
                    🏁 {ride.dropAddress}
                  </Text>
                </View>
                <View style={styles.rideRequestActions}>
                  <TouchableOpacity
                    style={styles.acceptButton}
                    onPress={async () => {
                      const success = await captain.acceptRide(ride.id);
                      if (success) {
                        Alert.alert('✅ Ride Accepted', 'Navigate to pickup location');
                      } else {
                        Alert.alert('Error', captain.error || 'Failed to accept ride');
                      }
                    }}
                  >
                    <Text style={styles.acceptButtonText}>ACCEPT</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Empty state */}
        {captain.isOnline && captain.availableRides.length === 0 && !captain.currentRide && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🚗</Text>
            <Text style={styles.emptyTitle}>Waiting for rides...</Text>
            <Text style={styles.emptyText}>
              New ride requests will appear here. Stay online to receive them.
            </Text>
          </View>
        )}

        {!captain.isOnline && !captain.currentRide && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>💤</Text>
            <Text style={styles.emptyTitle}>You're Offline</Text>
            <Text style={styles.emptyText}>
              Go online to start receiving ride requests and earnings.
            </Text>
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionGrid}>
            {[
              { icon: '📋', label: 'My Trips', onPress: () => router.push('/(captain)/trips') },
              { icon: '💰', label: 'Earnings', onPress: () => router.push('/(captain)/earnings') },
              /* { icon: '⭐', label: 'Ratings', onPress: () => router.push('/(captain)/ratings') },
              { icon: '📄', label: 'Documents', onPress: () => router.push('/(captain)/documents') },
              { icon: '🚘', label: 'Vehicle', onPress: () => router.push('/(captain)/vehicle') },
              { icon: '📊', label: 'Analytics', onPress: () => {} }, */
            ].map((action, idx) => (
              <TouchableOpacity key={idx} style={styles.actionCard} onPress={action.onPress}>
                <Text style={styles.actionIcon}>{action.icon}</Text>
                <Text style={styles.actionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutRow} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  // Header
  header: {
    paddingTop: 20, paddingHorizontal: 24, paddingBottom: 32,
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
  },
  headerOnline: { backgroundColor: Colors.primary },
  headerOffline: { backgroundColor: Colors.primaryDark },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  menuButton: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center',
  },
  menuIcon: { color: Colors.black, fontSize: 20 },
  headerTextCol: { flex: 1, marginLeft: 16 },
  welcomeText: { color: 'rgba(0,0,0,0.8)', fontSize: 14, fontWeight: '500' },
  statusText: { color: Colors.white, fontSize: 20, fontWeight: '800', marginTop: 4 },
  headerLogo: { width: 44, height: 44, borderRadius: 22 },
  // Toggle
  toggleContainer: { paddingHorizontal: 20, marginTop: -16 },
  toggleButton: {
    height: 56, borderRadius: 28, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 12,
    elevation: 8, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8,
  },
  toggleOnline: { backgroundColor: '#dc3545', shadowColor: '#dc3545' },
  toggleOffline: { backgroundColor: Colors.primary, shadowColor: '#28a745' },
  toggleIndicator: {
    width: 16, height: 16, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.4)',
  },
  toggleIndicatorActive: { backgroundColor: Colors.white },
  toggleText: { color: Colors.black, fontSize: 18, fontWeight: '900', letterSpacing: 2 },
  // Stats
  statsRow: {
    flexDirection: 'row', paddingHorizontal: 16, marginTop: 24, gap: 8,
  },
  statCard: {
    flex: 1, backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, borderRadius: 16,
    borderWidth: 1, borderColor: Colors.grey[200], padding: 16, alignItems: 'center',
  },
  statIcon: { fontSize: 24, marginBottom: 8 },
  statValue: { color: Colors.black, fontSize: 22, fontWeight: '900' },
  statLabel: { color: Colors.grey[700], fontSize: 12, fontWeight: '600', marginTop: 4 },
  // Active ride
  activeRideCard: {
    marginHorizontal: 16, marginTop: 20, backgroundColor: 'rgba(40, 167, 69, 0.08)',
    borderRadius: 20, borderWidth: 1, borderColor: 'rgba(40, 167, 69, 0.3)', padding: 16,
  },
  activeRideHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  activeDot: {
    width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary, marginRight: 8,
  },
  activeRideTitle: { color: Colors.primary, fontSize: 16, fontWeight: '700', flex: 1 },
  activeRideStatus: {
    color: Colors.white, fontSize: 12, fontWeight: '600',
    backgroundColor: 'rgba(40, 167, 69, 0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10,
  },
  activeRideBody: { flexDirection: 'row', alignItems: 'center' },
  activeRideRoute: { flex: 1 },
  routeRow: { flexDirection: 'row', alignItems: 'center' },
  routeDot: { width: 8, height: 8, borderRadius: 4, marginRight: 10 },
  routeText: { color: Colors.black, fontSize: 14, flex: 1 },
  routeConnector: { width: 2, height: 16, backgroundColor: Colors.grey[700], marginLeft: 3, marginVertical: 2 },
  activeRideFare: { color: Colors.black, fontSize: 24, fontWeight: '900', marginLeft: 16 },
  // Available rides
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionTitle: { color: Colors.black, fontSize: 16, fontWeight: '700', marginBottom: 12 },
  rideRequestCard: {
    backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, borderRadius: 16,
    borderWidth: 1, borderColor: Colors.grey[200], padding: 16, marginBottom: 8,
  },
  rideRequestTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  rideDistance: { color: Colors.grey[600], fontSize: 14, fontWeight: '600' },
  rideFare: { color: Colors.black, fontSize: 20, fontWeight: '900' },
  rideRequestRoute: { marginBottom: 12 },
  ridePickup: { color: Colors.grey[600], fontSize: 14, marginBottom: 4 },
  rideDrop: { color: Colors.grey[600], fontSize: 14 },
  rideRequestActions: { alignItems: 'flex-end' },
  acceptButton: {
    backgroundColor: Colors.primary, paddingHorizontal: 32, paddingVertical: 12, borderRadius: 12,
  },
  acceptButtonText: { color: Colors.white, fontSize: 16, fontWeight: '900', letterSpacing: 1 },
  // Empty
  emptyState: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: 32 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { color: Colors.black, fontSize: 20, fontWeight: '700', marginBottom: 8 },
  emptyText: { color: Colors.grey[700], fontSize: 15, textAlign: 'center', lineHeight: 22 },
  // Quick actions
  quickActions: { paddingHorizontal: 16, marginTop: 24 },
  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actionCard: {
    width: '31%', backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, borderRadius: 16,
    borderWidth: 1, borderColor: Colors.grey[200], padding: 16, alignItems: 'center',
  },
  actionIcon: { fontSize: 24, marginBottom: 6 },
  actionLabel: { color: Colors.black, fontSize: 12, fontWeight: '600', textAlign: 'center' },
  logoutRow: { alignItems: 'center', marginVertical: 32 },
  logoutText: { color: Colors.primary, fontSize: 16, fontWeight: '700' },
});
