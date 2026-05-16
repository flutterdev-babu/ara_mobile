/**
 * Fare / Ride Selection Screen
 * Converted from Flutter: lib/src/home/fare_screen.dart
 * - Route info (distance, duration)
 * - Vehicle type selection
 * - Payment method
 * - Book ride button
 * NOTE: Google Maps not available in Expo Go. Using placeholder route display.
 */

import React, { useState, useEffect } from 'react';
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
import { useUser } from '../../context/UserContext';
import { Colors } from '../../constants/colors';

const VEHICLE_ICONS: Record<string, string> = {
  BIKE: '🏍️',
  MOTO: '🏍️',
  MINI: '🚕',
  ECONOMY: '🚕',
  SEDAN: '🚗',
  PRIME: '🚗',
  PREMIUM: '🚗',
  SUV: '🚐',
  XL: '🚐',
  HEAVY: '🚐',
};

export default function FareScreen() {
  const router = useRouter();
  const user = useUser();
  const params = useLocalSearchParams<{
    pickupLat: string;
    pickupLng: string;
    pickupAddress: string;
    destinationLat: string;
    destinationLng: string;
    destinationAddress: string;
  }>();

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);
  const [isBooking, setIsBooking] = useState(false);

  const pickupLat = Number(params.pickupLat ?? 0);
  const pickupLng = Number(params.pickupLng ?? 0);
  const destLat = Number(params.destinationLat ?? 0);
  const destLng = Number(params.destinationLng ?? 0);

  // Simple straight-line distance calculation (Haversine)
  const distance = calcDistance(pickupLat, pickupLng, destLat, destLng);
  const duration = Math.max(Math.round(distance * 3), 5); // rough estimate

  useEffect(() => {
    user.fetchVehicleTypes();
  }, []);

  const handleBookRide = async () => {
    if (isBooking) return;
    if (user.vehicleTypes.length === 0) return;

    setIsBooking(true);
    const selectedVehicle = user.vehicleTypes[selectedIndex];

    const success = await user.bookRide({
      vehicleTypeId: selectedVehicle.id,
      cityCodeId: (user.user as any)?.cityCode?.id || '6996ffbbd1e9c000a1297434', // Use user's city or default (BLR)
      pickupLat,
      pickupLng,
      pickupAddress: params.pickupAddress ?? '',
      dropLat: destLat,
      dropLng: destLng,
      dropAddress: params.destinationAddress ?? '',
      distanceKm: distance,
      paymentMode: paymentMethod === 'Pay With Cash' ? 'CASH' : 'ONLINE',
    });

    setIsBooking(false);

    if (success) {
      Alert.alert('🚗 Ride Booked!', 'Waiting for Partner Confirmation', [
        { text: 'OK', onPress: () => router.replace('/(customer)') },
      ]);
    } else {
      Alert.alert('Failed', user.error || 'Failed to book ride');
    }
  };

  const showPaymentOptions = () => {
    const methods = ['UPI', 'Credit Card', 'Debit Card', 'Wallet', 'Pay With Cash'];
    Alert.alert(
      'Select Payment Method',
      '',
      methods.map((m) => ({
        text: m,
        onPress: () => setPaymentMethod(m),
      }))
    );
  };

  // Vehicle Options
  const [estimatedFares, setEstimatedFares] = useState<Record<string, number>>({});

  useEffect(() => {
    const fetchEstimates = async () => {
      if (user.vehicleTypes.length === 0) return;

      const cityId = (user.user as any)?.cityCodeId || (user.user as any)?.cityCode?.id || '6996ffbbd1e9c000a1297434';
      const res = await user.estimateFare({
        pickupLat,
        pickupLng,
        dropLat: destLat,
        dropLng: destLng,
        cityCodeId: cityId,
        rideType: 'LOCAL',
      });

      if (res && res.vehicleOptions) {
        const estimates: Record<string, number> = {};
        res.vehicleOptions.forEach((opt: any) => {
          estimates[opt.vehicleTypeId] = opt.totalFare;
        });
        setEstimatedFares(estimates);
      } else {
        // Fallback to local calculation if API fails
        const estimates: Record<string, number> = {};
        user.vehicleTypes.forEach(v => {
          estimates[v.id] = Math.round((v.baseFare ?? 0) + (v.perKmPrice ?? 0) * distance);
        });
        setEstimatedFares(estimates);
      }
    };

    fetchEstimates();
  }, [user.vehicleTypes, distance]);

  if (user.isLoading && user.vehicleTypes.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingCenter}>
          <ActivityIndicator color={Colors.primary} size="large" />
          <Text style={styles.loadingText}>Loading ride options...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Choose Ride</Text>
        {/* Distance & time badge */}
        <View style={styles.infoBadge}>
          <Text style={styles.infoBadgeText}>
            📏 {distance.toFixed(1)} km  ⏱ {duration} min
          </Text>
        </View>
      </View>

      {/* Route Summary */}
      <View style={styles.routeCard}>
        <View style={styles.routeRow}>
          <View style={[styles.routeDot, { backgroundColor: Colors.green }]} />
          <Text style={styles.routeAddress} numberOfLines={1}>
            {params.pickupAddress || 'Pickup'}
          </Text>
        </View>
        <View style={styles.routeLine} />
        <View style={styles.routeRow}>
          <View style={[styles.routeDot, { backgroundColor: Colors.primary }]} />
          <Text style={styles.routeAddress} numberOfLines={1}>
            {params.destinationAddress || 'Destination'}
          </Text>
        </View>
      </View>

      {/* Vehicle Options */}
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionLabel}>Available Rides</Text>
        {user.vehicleTypes.map((vehicle, idx) => {
          const icon = VEHICLE_ICONS[vehicle.name.toUpperCase()] ?? '🚕';
          const fare = estimatedFares[vehicle.id] ??
            (vehicle.perKmPrice ? Math.round((vehicle.baseFare ?? 0) + (vehicle.perKmPrice * distance)) : 0);
          const isSelected = idx === selectedIndex;

          return (
            <TouchableOpacity
              key={vehicle.id}
              style={[styles.vehicleCard, isSelected && styles.vehicleCardSelected]}
              onPress={() => setSelectedIndex(idx)}
              activeOpacity={0.7}
            >
              <Text style={styles.vehicleIcon}>{icon}</Text>
              <View style={styles.vehicleInfo}>
                <Text style={styles.vehicleName}>{vehicle.name}</Text>
                <Text style={styles.vehicleCapacity}>
                  {vehicle.capacity ? `${vehicle.capacity} seats` : 'Standard'}
                </Text>
              </View>
              <View style={styles.vehiclePriceCol}>
                <Text style={styles.vehiclePrice}>₹{fare}</Text>
                {idx === 0 && <Text style={styles.fastestBadge}>Fastest</Text>}
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Payment */}
        <TouchableOpacity style={styles.paymentRow} onPress={showPaymentOptions}>
          <Text style={styles.paymentIcon}>💳</Text>
          <Text style={styles.paymentText}>
            {paymentMethod || 'Select Payment Method'}
          </Text>
          <Text style={styles.paymentArrow}>›</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Book Button */}
      <View style={styles.bookContainer}>
        <TouchableOpacity
          style={[styles.bookButton, isBooking && styles.bookButtonDisabled]}
          onPress={isBooking ? undefined : handleBookRide}
          activeOpacity={0.8}
        >
          {isBooking ? (
            <ActivityIndicator color={Colors.white} size="small" />
          ) : (
            <Text style={styles.bookButtonText}>BOOK RIDE</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

/** Haversine distance in km */
function calcDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  loadingCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: Colors.grey[600],
    marginTop: 16,
    fontSize: 15,
  },
  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 12,
  },
  backButton: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    color: Colors.black,
    fontSize: 24,
  },
  headerTitle: {
    flex: 1,
    color: Colors.white,
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 4,
  },
  infoBadge: {
    backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
  },
  infoBadgeText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '600',
  },
  // Route card
  routeCard: {
    marginHorizontal: 16,
    backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  routeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12,
  },
  routeAddress: {
    flex: 1,
    color: Colors.black,
    fontSize: 14,
  },
  routeLine: {
    width: 2,
    height: 20,
    backgroundColor: Colors.grey[700],
    marginLeft: 4,
    marginVertical: 4,
  },
  // Vehicles
  sectionLabel: {
    color: Colors.grey[600],
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginHorizontal: 16,
    marginBottom: 12,
  },
  vehicleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    padding: 16,
    backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'transparent',
    marginBottom: 8,
  },
  vehicleCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: 'rgba(244, 67, 54, 0.06)',
  },
  vehicleIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  vehicleInfo: {
    flex: 1,
  },
  vehicleName: {
    color: Colors.black,
    fontSize: 16,
    fontWeight: '700',
  },
  vehicleCapacity: {
    color: Colors.grey[700],
    fontSize: 13,
    marginTop: 2,
  },
  vehiclePriceCol: {
    alignItems: 'flex-end',
  },
  vehiclePrice: {
    color: Colors.black,
    fontSize: 20,
    fontWeight: '900',
  },
  fastestBadge: {
    color: Colors.green,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
  // Payment
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    padding: 16,
    backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4,
    borderRadius: 16,
    marginTop: 8,
    marginBottom: 16,
  },
  paymentIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  paymentText: {
    flex: 1,
    color: Colors.black,
    fontSize: 15,
    fontWeight: '500',
  },
  paymentArrow: {
    color: Colors.grey[700],
    fontSize: 20,
  },
  // Book
  bookContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.grey[800],
  },
  bookButton: {
    height: 58,
    backgroundColor: Colors.primary,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  bookButtonDisabled: {
    opacity: 0.7,
  },
  bookButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
});
