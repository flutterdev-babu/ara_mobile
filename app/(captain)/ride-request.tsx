/**
 * Incoming Ride Request Details Screen
 * Converted from Flutter: lib/src/captain/captain_ride_request_screen.dart
 * Displays ride route, fare, customer info, and accept/decline buttons
 */

import React, { useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useCaptain } from '../../context/CaptainContext';
import { Colors } from '../../constants/colors';

export default function RideRequestScreen() {
  const router = useRouter();
  const captain = useCaptain();
  const { rideId } = useLocalSearchParams<{ rideId: string }>();

  // Find the ride details
  const ride = useMemo(() => {
    return captain.availableRides.find(r => r.id === rideId);
  }, [captain.availableRides, rideId]);

  if (!ride) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyCenter}>
          <Text style={styles.emptyTitle}>Ride no longer available</Text>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleAccept = async () => {
    const success = await captain.acceptRide(ride.id);
    if (success) {
      Alert.alert('✅ Ride Accepted', 'Navigate to pickup location', [
        { text: 'OK', onPress: () => router.replace('/(captain)/active-ride') }
      ]);
    } else {
      Alert.alert('Error', captain.error || 'Failed to accept ride');
    }
  };

  const earnings = ride.riderEarnings ?? ride.totalFare ?? Math.round(ride.distanceKm * 12);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBack}>
          <Text style={styles.headerBackIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ride Request</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Earnings Card */}
        <View style={styles.earningsCard}>
          <Text style={styles.earningsLabel}>You will earn</Text>
          <Text style={styles.earningsValue}>₹{Math.floor(earnings)}</Text>
          <View style={styles.distanceBadge}>
            <Text style={styles.distanceText}>{ride.distanceKm.toFixed(1)} km trip</Text>
          </View>
        </View>

        {/* Vehicle Type (if any) */}
        {ride.vehicleType && (
          <View style={styles.vehicleCard}>
            <View style={styles.vehicleIconBg}>
              <Text style={styles.vehicleIcon}>🚕</Text>
            </View>
            <View style={styles.vehicleInfo}>
              <Text style={styles.vehicleName}>{ride.vehicleType.name}</Text>
              <Text style={styles.vehiclePrice}>
                ₹{ride.vehicleType.perKmPrice ? ride.vehicleType.perKmPrice.toFixed(1) : '--'}/km
              </Text>
            </View>
          </View>
        )}

        {/* Route Info */}
        <Text style={styles.sectionTitle}>Route Details</Text>
        <View style={styles.routeCard}>
          {/* Pickup */}
          <View style={styles.routeRow}>
            <View style={styles.routeIconBgGreen}>
              <Text style={styles.routeIconPin}>📍</Text>
            </View>
            <View style={styles.routeTextCol}>
              <Text style={styles.routeLabel}>Pickup Location</Text>
              <Text style={styles.routeAddress}>{ride.pickupAddress}</Text>
            </View>
          </View>
          <View style={styles.routeDivider} />
          {/* Drop */}
          <View style={styles.routeRow}>
            <View style={styles.routeIconBgRed}>
              <Text style={styles.routeIconPin}>🏁</Text>
            </View>
            <View style={styles.routeTextCol}>
              <Text style={styles.routeLabel}>Drop Location</Text>
              <Text style={styles.routeAddress}>{ride.dropAddress}</Text>
            </View>
          </View>
        </View>

        {/* Customer Info */}
        {ride.user && (
          <>
            <Text style={styles.sectionTitle}>Customer</Text>
            <View style={styles.customerCard}>
              <View style={styles.customerAvatar}>
                <Text style={styles.customerAvatarText}>
                  {ride.user.name?.[0]?.toUpperCase() ?? '👤'}
                </Text>
              </View>
              <View style={styles.customerInfo}>
                <Text style={styles.customerName}>{ride.user.name}</Text>
                <Text style={styles.customerPhone}>{ride.user.phone}</Text>
              </View>
            </View>
          </>
        )}
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.declineButton}
          onPress={() => router.back()}
          disabled={captain.isLoading}
        >
          <Text style={styles.declineText}>Decline</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.acceptButton, captain.isLoading && styles.acceptLoading]}
          onPress={handleAccept}
          disabled={captain.isLoading}
        >
          {captain.isLoading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <>
              <Text style={styles.acceptIcon}>✅</Text>
              <Text style={styles.acceptText}>Accept</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  emptyCenter: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyTitle: { color: Colors.black, fontSize: 18, marginBottom: 16 },
  backBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, backgroundColor: Colors.grey[100] },
  backBtnText: { color: Colors.white, fontSize: 16 },
  
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 12 },
  headerBack: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  headerBackIcon: { color: Colors.white, fontSize: 24 },
  headerTitle: { flex: 1, color: Colors.white, fontSize: 18, fontWeight: '700', textAlign: 'center' },
  
  content: { padding: 20 },
  
  earningsCard: {
    padding: 24, borderRadius: 20, backgroundColor: '#8B0000',
    alignItems: 'center', marginBottom: 24,
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 8,
  },
  earningsLabel: { color: 'rgba(0,0,0,0.7)', fontSize: 14 },
  earningsValue: { color: Colors.black, fontSize: 48, fontWeight: '900', marginVertical: 8 },
  distanceBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  distanceText: { color: Colors.black, fontSize: 14, fontWeight: '600' },
  
  vehicleCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, borderRadius: 16, padding: 16, marginBottom: 20 },
  vehicleIconBg: { width: 48, height: 48, borderRadius: 12, backgroundColor: Colors.grey[100], justifyContent: 'center', alignItems: 'center' },
  vehicleIcon: { fontSize: 24 },
  vehicleInfo: { flex: 1, marginLeft: 16 },
  vehicleName: { color: Colors.black, fontSize: 16, fontWeight: '700' },
  vehiclePrice: { color: Colors.grey[600], fontSize: 14, marginTop: 2 },
  
  sectionTitle: { color: Colors.black, fontSize: 18, fontWeight: '700', marginBottom: 16 },
  
  routeCard: { backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, borderRadius: 16, padding: 16, marginBottom: 24 },
  routeRow: { flexDirection: 'row', alignItems: 'flex-start' },
  routeIconBgGreen: { padding: 8, backgroundColor: 'rgba(40,167,69,0.15)', borderRadius: 8, marginRight: 16 },
  routeIconBgRed: { padding: 8, backgroundColor: 'rgba(220,53,69,0.15)', borderRadius: 8, marginRight: 16 },
  routeIconPin: { fontSize: 16 },
  routeTextCol: { flex: 1 },
  routeLabel: { color: Colors.grey[700], fontSize: 12, fontWeight: '600', marginBottom: 4, letterSpacing: 1 },
  routeAddress: { color: Colors.black, fontSize: 15, lineHeight: 20 },
  routeDivider: { height: 16 },
  
  customerCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, borderRadius: 16, padding: 16, marginBottom: 32 },
  customerAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.grey[100], justifyContent: 'center', alignItems: 'center' },
  customerAvatarText: { color: Colors.black, fontSize: 20 },
  customerInfo: { flex: 1, marginLeft: 16 },
  customerName: { color: Colors.black, fontSize: 16, fontWeight: '700' },
  customerPhone: { color: Colors.grey[600], fontSize: 14, marginTop: 2 },
  
  footer: { flexDirection: 'row', paddingHorizontal: 20, paddingBottom: 24, paddingTop: 16, borderTopWidth: 1, borderTopColor: Colors.grey[900], gap: 16 },
  declineButton: { flex: 1, height: 56, borderRadius: 16, borderWidth: 1, borderColor: Colors.grey[600], justifyContent: 'center', alignItems: 'center' },
  declineText: { color: Colors.black, fontSize: 16, fontWeight: '600' },
  acceptButton: { flex: 2, flexDirection: 'row', height: 56, borderRadius: 16, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', gap: 8 },
  acceptLoading: { opacity: 0.7 },
  acceptIcon: { fontSize: 18 },
  acceptText: { color: Colors.black, fontSize: 18, fontWeight: '800', letterSpacing: 1 },
});
