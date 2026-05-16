import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView, TouchableOpacity, Alert, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useCaptain } from '../../context/CaptainContext';
import { Colors } from '../../constants/colors';
import { rideStatusDisplayName, rideFareString, RideStatus } from '../../types/ride.types';

export default function TripDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const captain = useCaptain();

  const [otp, setOtp] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (id) {
      captain.fetchRideById(id);
    }
  }, [id]);

  const ride = captain.selectedRide;

  const handleAction = async (action: string) => {
    if (!ride) return;
    setIsProcessing(true);
    let success = false;

    switch (action) {
      case 'ACCEPT':
        success = await captain.acceptRide(ride.id);
        if (success) {
          Alert.alert('✅ Ride Accepted', 'Navigate to pickup location');
          captain.fetchRideById(ride.id);
        } else {
          Alert.alert('Error', captain.error || 'Failed to accept ride');
        }
        break;
      case 'ARRIVED':
        success = await captain.markArrived(ride.id);
        if (success) {
          Alert.alert('✅', 'Marked as arrived at pickup');
          captain.fetchRideById(ride.id);
        } else {
          Alert.alert('Error', captain.error || 'Failed to update');
        }
        break;
      case 'START':
        if (!otp || otp.length < 4) {
          Alert.alert('OTP Required', 'Enter the OTP provided by the customer');
          setIsProcessing(false);
          return;
        }
        success = await captain.startTrip(ride.id, otp);
        if (success) {
          Alert.alert('🚗', 'Trip started!');
          captain.fetchRideById(ride.id);
        } else {
          Alert.alert('Error', captain.error || 'Invalid OTP');
        }
        break;
      case 'COMPLETE':
        Alert.alert('Complete Ride', 'Are you sure you want to complete this ride?', [
          { text: 'Cancel', style: 'cancel', onPress: () => setIsProcessing(false) },
          {
            text: 'Complete',
            onPress: async () => {
              const ok = await captain.completeRide(ride.id);
              setIsProcessing(false);
              if (ok) {
                Alert.alert('✅ Ride Completed', 'Great job!');
                captain.fetchRideById(ride.id);
              } else {
                Alert.alert('Error', captain.error || 'Failed to complete');
              }
            },
          },
        ]);
        return;
    }
    setIsProcessing(false);
  };

  const statusColor = (s?: RideStatus) => {
    if (!s) return Colors.black;
    return s === RideStatus.COMPLETED ? '#28a745' : s === RideStatus.CANCELLED ? Colors.primary : Colors.blue;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Trip Details</Text>
        <View style={{ width: 48 }} />
      </View>

      {captain.isLoading && !ride ? (
        <View style={styles.loading}><ActivityIndicator color={Colors.primary} size="large" /></View>
      ) : ride ? (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.label}>Status</Text>
              <View style={[styles.statusChip, { backgroundColor: statusColor(ride.status) + '20' }]}>
                <Text style={[styles.statusText, { color: statusColor(ride.status) }]}>
                  {rideStatusDisplayName(ride.status)}
                </Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text style={styles.label}>Date & Time</Text>
              <Text style={styles.value}>
                {ride.createdAt ? new Date(ride.createdAt).toLocaleString() : '---'}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text style={styles.label}>Ride ID</Text>
              <Text style={styles.value}>{ride.id}</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Route</Text>
          <View style={styles.card}>
            <View style={styles.routeRow}>
              <Text style={styles.routeIcon}>📍</Text>
              <View style={styles.routeContent}>
                <Text style={styles.routeLabel}>Pickup Location</Text>
                <Text style={styles.routeText}>{ride.pickupAddress}</Text>
              </View>
            </View>
            <View style={styles.routeLine} />
            <View style={styles.routeRow}>
              <Text style={styles.routeIcon}>🏁</Text>
              <View style={styles.routeContent}>
                <Text style={styles.routeLabel}>Drop Location</Text>
                <Text style={styles.routeText}>{ride.dropAddress}</Text>
              </View>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Fare Summary</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.label}>Distance</Text>
              <Text style={styles.value}>{ride.distanceKm?.toFixed(1)} km</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text style={styles.label}>Ride Earnings</Text>
              <Text style={styles.fareValue}>{rideFareString(ride)}</Text>
            </View>
            {ride.paymentStatus && (
              <>
                <View style={styles.divider} />
                <View style={styles.row}>
                  <Text style={styles.label}>Payment Status</Text>
                  <Text style={styles.value}>{ride.paymentStatus}</Text>
                </View>
              </>
            )}
          </View>

          {ride.rating && (
            <>
              <Text style={styles.sectionTitle}>Feedback</Text>
              <View style={styles.card}>
                <View style={styles.row}>
                  <Text style={styles.label}>Rating</Text>
                  <Text style={styles.value}>⭐ {ride.rating.toFixed(1)} / 5.0</Text>
                </View>
                {ride.comment && (
                  <View style={{ marginTop: 8 }}>
                    <Text style={styles.label}>Comment</Text>
                    <Text style={[styles.value, { marginTop: 4 }]}>{ride.comment}</Text>
                  </View>
                )}
              </View>
            </>
          )}

          {/* OTP Input (for starting trip) */}
          {(ride.status === RideStatus.ACCEPTED || ride.status === RideStatus.ARRIVED) && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Enter Customer OTP to Start</Text>
              <TextInput
                style={styles.otpInput}
                value={otp}
                onChangeText={setOtp}
                placeholder="Enter OTP"
                placeholderTextColor={Colors.grey[500]}
                keyboardType="number-pad"
                maxLength={6}
                textAlign="center"
              />
            </View>
          )}

          {/* Action Buttons */}
          {(ride.status === RideStatus.PENDING || (!ride.status)) && (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: Colors.primary, marginBottom: 20 }]}
              onPress={() => handleAction('ACCEPT')}
              disabled={isProcessing}
            >
              {isProcessing ? <ActivityIndicator color="#fff" /> : <Text style={styles.actionButtonText}>ACCEPT RIDE</Text>}
            </TouchableOpacity>
          )}

          {ride.status === RideStatus.ACCEPTED && (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: Colors.primary, marginBottom: 20 }]}
              onPress={() => handleAction('ARRIVED')}
              disabled={isProcessing}
            >
              {isProcessing ? <ActivityIndicator color="#fff" /> : <Text style={styles.actionButtonText}>📍 I'VE ARRIVED</Text>}
            </TouchableOpacity>
          )}

          {(ride.status === RideStatus.ACCEPTED || ride.status === RideStatus.ARRIVED) && (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: Colors.primary, marginBottom: 20 }]}
              onPress={() => handleAction('START')}
              disabled={isProcessing}
            >
              {isProcessing ? <ActivityIndicator color="#fff" /> : <Text style={styles.actionButtonText}>🚗 START TRIP</Text>}
            </TouchableOpacity>
          )}

          {ride.status === RideStatus.STARTED && (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: Colors.primary, marginBottom: 20 }]}
              onPress={() => handleAction('COMPLETE')}
              disabled={isProcessing}
            >
              {isProcessing ? <ActivityIndicator color="#fff" /> : <Text style={styles.actionButtonText}>✅ COMPLETE RIDE</Text>}
            </TouchableOpacity>
          )}

        </ScrollView>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Ride details not found.</Text>
        </View>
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
  sectionTitle: { color: Colors.black, fontSize: 16, fontWeight: '700', marginTop: 16, marginBottom: 8, marginLeft: 4 },
  card: {
    backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, borderRadius: 16, padding: 16, marginBottom: 16,
    borderWidth: 1, borderColor: Colors.grey[200],
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { color: Colors.grey[600], fontSize: 14, fontWeight: '500' },
  value: { color: Colors.black, fontSize: 14, fontWeight: '600' },
  fareValue: { color: Colors.black, fontSize: 18, fontWeight: '900' },
  divider: { height: 1, backgroundColor: Colors.grey[100], marginVertical: 12 },
  statusChip: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 12, fontWeight: '700' },
  routeRow: { flexDirection: 'row', alignItems: 'flex-start' },
  routeIcon: { fontSize: 20, marginRight: 12, marginTop: 2 },
  routeContent: { flex: 1 },
  routeLabel: { color: Colors.grey[500], fontSize: 12, marginBottom: 4 },
  routeText: { color: Colors.black, fontSize: 14, fontWeight: '500', lineHeight: 20 },
  routeLine: { width: 2, height: 24, backgroundColor: Colors.grey[300], marginLeft: 9, marginVertical: 4 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: Colors.grey[600], fontSize: 16 },
  actionButton: {
    height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center',
    elevation: 6, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, marginTop: 10,
  },
  actionButtonText: { color: Colors.white, fontSize: 18, fontWeight: '900', letterSpacing: 1 },
  otpInput: {
    backgroundColor: Colors.white, borderRadius: 14, borderWidth: 1, borderColor: Colors.grey[300],
    height: 52, color: Colors.black, fontSize: 22, fontWeight: '700', letterSpacing: 8, marginTop: 12,
  },
});
