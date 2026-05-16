/**
 * Active Ride Management Screen
 * Converted from Flutter: lib/src/captain/captain_active_ride_screen.dart
 * Status flow: ACCEPTED → ARRIVED → STARTED → COMPLETED
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useCaptain } from '../../context/CaptainContext';
import { Colors } from '../../constants/colors';
import { RideStatus, rideStatusDisplayName } from '../../types/ride.types';

export default function ActiveRideScreen() {
  const router = useRouter();
  const captain = useCaptain();
  const ride = captain.currentRide;

  const [otp, setOtp] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!ride) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyCenter}>
          <Text style={styles.emptyIcon}>🚗</Text>
          <Text style={styles.emptyTitle}>No Active Ride</Text>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>← Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleAction = async (action: string) => {
    setIsProcessing(true);
    let success = false;

    switch (action) {
      case 'ARRIVED':
        success = await captain.markArrived(ride.id);
        if (success) Alert.alert('✅', 'Marked as arrived at pickup');
        break;
      case 'START':
        if (!otp || otp.length < 4) {
          Alert.alert('OTP Required', 'Enter the OTP provided by the customer');
          setIsProcessing(false);
          return;
        }
        success = await captain.startTrip(ride.id, otp);
        if (success) Alert.alert('🚗', 'Trip started!');
        else Alert.alert('Error', captain.error || 'Invalid OTP');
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
                Alert.alert('✅ Ride Completed', 'Great job!', [
                  { text: 'OK', onPress: () => router.replace('/(captain)') },
                ]);
              } else {
                Alert.alert('Error', captain.error || 'Failed to complete');
              }
            },
          },
        ]);
        return;
      case 'CANCEL':
        Alert.alert('Cancel Ride', 'Are you sure you want to cancel?', [
          { text: 'No', style: 'cancel', onPress: () => setIsProcessing(false) },
          {
            text: 'Yes, Cancel',
            style: 'destructive',
            onPress: async () => {
              const ok = await captain.cancelRide(ride.id);
              setIsProcessing(false);
              if (ok) {
                Alert.alert('Cancelled', '', [
                  { text: 'OK', onPress: () => router.replace('/(captain)') },
                ]);
              }
            },
          },
        ]);
        return;
    }
    setIsProcessing(false);
  };

  const statusColor = ride.status === RideStatus.STARTED ? '#28a745'
    : ride.status === RideStatus.ARRIVED ? '#FF9800'
    : Colors.blue;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBack}>
          <Text style={styles.headerBackIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Active Ride</Text>
        <View style={[styles.statusBadge, { backgroundColor: statusColor + '20', borderColor: statusColor }]}>
          <Text style={[styles.statusBadgeText, { color: statusColor }]}>
            {rideStatusDisplayName(ride.status)}
          </Text>
        </View>
      </View>

      {/* Route Card */}
      <View style={styles.routeCard}>
        <View style={styles.routeSection}>
          <View style={[styles.routeDot, { backgroundColor: Colors.green }]} />
          <View style={styles.routeTextCol}>
            <Text style={styles.routeLabel}>PICKUP</Text>
            <Text style={styles.routeAddress} numberOfLines={2}>{ride.pickupAddress}</Text>
          </View>
        </View>
        <View style={styles.routeConnector} />
        <View style={styles.routeSection}>
          <View style={[styles.routeDot, { backgroundColor: Colors.primary }]} />
          <View style={styles.routeTextCol}>
            <Text style={styles.routeLabel}>DROP</Text>
            <Text style={styles.routeAddress} numberOfLines={2}>{ride.dropAddress}</Text>
          </View>
        </View>
      </View>

      {/* Ride Info */}
      <View style={styles.infoRow}>
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Distance</Text>
          <Text style={styles.infoValue}>{ride.distanceKm.toFixed(1)} km</Text>
        </View>
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Fare</Text>
          <Text style={styles.infoValue}>₹{ride.totalFare ?? '---'}</Text>
        </View>
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>OTP</Text>
          <Text style={styles.infoValue}>{ride.userOtp ?? '----'}</Text>
        </View>
      </View>

      {/* Customer Info */}
      {ride.user && (
        <View style={styles.customerCard}>
          <View style={styles.customerAvatar}>
            <Text style={styles.customerAvatarText}>
              {ride.user.name?.[0]?.toUpperCase() ?? '👤'}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.customerName}>{ride.user.name ?? 'Customer'}</Text>
            <Text style={styles.customerPhone}>{ride.user.phone ?? ''}</Text>
          </View>
          <TouchableOpacity style={styles.callButton}>
            <Text style={styles.callIcon}>📞</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* OTP Input (for starting trip) */}
      {(ride.status === RideStatus.ACCEPTED || ride.status === RideStatus.ARRIVED) && (
        <View style={styles.otpSection}>
          <Text style={styles.otpLabel}>Enter Customer OTP to Start Trip</Text>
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
      <View style={styles.actionContainer}>
        {ride.status === RideStatus.ACCEPTED && (
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: Colors.primary }]}
            onPress={() => handleAction('ARRIVED')}
            disabled={isProcessing}
          >
            {isProcessing ? <ActivityIndicator color="#fff" /> :
              <Text style={styles.actionButtonText}>📍 I'VE ARRIVED</Text>}
          </TouchableOpacity>
        )}

        {(ride.status === RideStatus.ACCEPTED || ride.status === RideStatus.ARRIVED) && (
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: Colors.primary }]}
            onPress={() => handleAction('START')}
            disabled={isProcessing}
          >
            {isProcessing ? <ActivityIndicator color="#fff" /> :
              <Text style={styles.actionButtonText}>🚗 START TRIP</Text>}
          </TouchableOpacity>
        )}

        {ride.status === RideStatus.STARTED && (
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: Colors.primary }]}
            onPress={() => handleAction('COMPLETE')}
            disabled={isProcessing}
          >
            {isProcessing ? <ActivityIndicator color="#fff" /> :
              <Text style={styles.actionButtonText}>✅ COMPLETE RIDE</Text>}
          </TouchableOpacity>
        )}

        {ride.status !== RideStatus.COMPLETED && ride.status !== RideStatus.CANCELLED && (
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => handleAction('CANCEL')}
            disabled={isProcessing}
          >
            <Text style={styles.cancelButtonText}>Cancel Ride</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  emptyCenter: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { color: Colors.black, fontSize: 20, fontWeight: '700' },
  backBtn: { marginTop: 24, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: Colors.primary },
  backBtnText: { color: Colors.primary, fontSize: 16, fontWeight: '600' },
  // Header
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  headerBack: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  headerBackIcon: { color: Colors.white, fontSize: 24 },
  headerTitle: { flex: 1, color: Colors.white, fontSize: 18, fontWeight: '700' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1 },
  statusBadgeText: { fontSize: 12, fontWeight: '700' },
  // Route
  routeCard: { marginHorizontal: 16, backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, borderRadius: 20, padding: 20, marginBottom: 16 },
  routeSection: { flexDirection: 'row', alignItems: 'flex-start' },
  routeDot: { width: 12, height: 12, borderRadius: 6, marginRight: 12, marginTop: 4 },
  routeTextCol: { flex: 1 },
  routeLabel: { color: Colors.grey[700], fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 4 },
  routeAddress: { color: Colors.black, fontSize: 15 },
  routeConnector: { width: 2, height: 24, backgroundColor: Colors.grey[700], marginLeft: 5, marginVertical: 4 },
  // Info
  infoRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 16 },
  infoCard: { flex: 1, backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, borderRadius: 14, padding: 14, alignItems: 'center' },
  infoLabel: { color: Colors.grey[700], fontSize: 11, fontWeight: '600', marginBottom: 4 },
  infoValue: { color: Colors.black, fontSize: 18, fontWeight: '900' },
  // Customer
  customerCard: {
    flexDirection: 'row', alignItems: 'center', marginHorizontal: 16,
    backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, borderRadius: 16, padding: 16, marginBottom: 16,
  },
  customerAvatar: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(244,67,54,0.15)',
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  customerAvatarText: { color: Colors.primary, fontSize: 20, fontWeight: '700' },
  customerName: { color: Colors.black, fontSize: 16, fontWeight: '700' },
  customerPhone: { color: Colors.grey[600], fontSize: 14, marginTop: 2 },
  callButton: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(40,167,69,0.15)',
    justifyContent: 'center', alignItems: 'center',
  },
  callIcon: { fontSize: 20 },
  // OTP
  otpSection: { marginHorizontal: 16, marginBottom: 16 },
  otpLabel: { color: Colors.grey[600], fontSize: 13, fontWeight: '600', marginBottom: 8 },
  otpInput: {
    backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, borderRadius: 14, borderWidth: 1, borderColor: Colors.grey[200],
    height: 52, color: Colors.black, fontSize: 22, fontWeight: '700', letterSpacing: 8,
  },
  // Actions
  actionContainer: { paddingHorizontal: 16, marginTop: 'auto', paddingBottom: 16, gap: 10 },
  actionButton: {
    height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center',
    elevation: 6, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8,
  },
  actionButtonText: { color: Colors.white, fontSize: 18, fontWeight: '900', letterSpacing: 1 },
  cancelButton: {
    height: 48, justifyContent: 'center', alignItems: 'center',
    borderRadius: 14, borderWidth: 1.5, borderColor: Colors.primary,
  },
  cancelButtonText: { color: Colors.primary, fontSize: 16, fontWeight: '700' },
});
