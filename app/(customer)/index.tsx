/**
 * Customer Home Screen
 * Converted from Flutter: lib/src/home/home_screen.dart
 * - Premium gradient header with "Where to?" 
 * - Destination search bar
 * - Pickup location display
 * - Quick-access place categories
 * - Menu drawer link
 */

import React, { useState, useEffect } from 'react';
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
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Location from 'expo-location';
import { useAuth } from '../../context/AuthContext';
import { useUser } from '../../context/UserContext';
import { Colors } from '../../constants/colors';
import * as PlacesService from '../../services/places';
import { RideStatus } from '../../types/ride.types';

export default function CustomerHomeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    pickupAddress?: string;
    pickupLat?: string;
    pickupLng?: string;
    destinationAddress?: string;
    destinationLat?: string;
    destinationLng?: string;
  }>();
  const auth = useAuth();
  const user = useUser();

  const [pickupAddress, setPickupAddress] = useState('Detecting location...');
  const [pickupLat, setPickupLat] = useState<number | null>(null);
  const [pickupLng, setPickupLng] = useState<number | null>(null);
  const [destinationAddress, setDestinationAddress] = useState('');
  const [destinationLat, setDestinationLat] = useState<number | null>(null);
  const [destinationLng, setDestinationLng] = useState<number | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    user.fetchProfile();
    user.fetchActiveRide();
    user.fetchSavedPlaces();
    requestLocation();
  }, []);

  // Update locations when returning from search screen
  useEffect(() => {
    if (params.pickupAddress) {
      setPickupAddress(params.pickupAddress);
      setPickupLat(Number(params.pickupLat));
      setPickupLng(Number(params.pickupLng));
    }
    if (params.destinationAddress) {
      setDestinationAddress(params.destinationAddress);
      setDestinationLat(Number(params.destinationLat));
      setDestinationLng(Number(params.destinationLng));
    }
  }, [params]);

  const requestLocation = async () => {
    setIsLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setPickupAddress('Permission denied');
        setIsLocating(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude, longitude } = location.coords;
      setPickupLat(latitude);
      setPickupLng(longitude);

      const address = await PlacesService.getAddressFromCoordinates(latitude, longitude);
      setPickupAddress(address || 'Unknown location');
    } catch (e) {
      console.error('Error getting location:', e);
      setPickupAddress('Failed to get location');
    } finally {
      setIsLocating(false);
    }
  };

  const handleSearchDestination = () => {
    router.push({
      pathname: '/(customer)/location-search',
      params: { type: 'destination', pickupLat: String(pickupLat ?? ''), pickupLng: String(pickupLng ?? '') },
    });
  };

  const handleSearchPickup = () => {
    router.push({
      pathname: '/(customer)/location-search',
      params: { type: 'pickup', pickupLat: String(pickupLat ?? ''), pickupLng: String(pickupLng ?? '') },
    });
  };

  const handleGoToFare = () => {
    if (!destinationAddress) {
      Alert.alert('Missing Destination', 'Please enter a destination');
      return;
    }
    router.push({
      pathname: '/(customer)/fare',
      params: {
        pickupLat: String(pickupLat ?? 0),
        pickupLng: String(pickupLng ?? 0),
        pickupAddress,
        destinationLat: String(destinationLat ?? 0),
        destinationLng: String(destinationLng ?? 0),
        destinationAddress,
      },
    });
  };

  const handleLogout = async () => {
    user.clear();
    await auth.logout();
    router.replace('/auth/login');
  };

  const firstName = user.displayName ? user.displayName.split(' ')[0] : 'Rider';

  const categories = [
    { 
      icon: '🏠', 
      label: 'Home', 
      color: '#2196F3', 
      address: user.savedPlaces?.find(p => p.type === 'HOME')?.address 
    },
    { 
      icon: '🏢', 
      label: 'Work', 
      color: '#FF9800', 
      address: user.savedPlaces?.find(p => p.type === 'WORK')?.address 
    },
    { 
      icon: '🏥', 
      label: 'Hospital', 
      color: '#4CAF50',
      address: user.savedPlaces?.find(p => p.type === 'HOSPITAL')?.address 
    },
    { icon: '🛒', label: 'Market', color: '#9C27B0' },
    { icon: '⭐', label: 'Favorites', color: '#FFC107' },
  ];

  const handleQuickSelect = (cat: any) => {
    if (cat.address) {
      setDestinationAddress(cat.address);
      // In a real app, we'd have lat/lng for these too
      setDestinationLat(12.9716); // Mock coords
      setDestinationLng(77.5946);
    } else {
      handleSearchDestination();
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Premium Gradient Header */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <TouchableOpacity style={styles.menuButton} onPress={() => router.push('/(customer)/menu')}>
              <Text style={styles.menuIcon}>☰</Text>
            </TouchableOpacity>
            <View style={styles.headerTextCol}>
              <Text style={styles.welcomeText}>Welcome back, {firstName}</Text>
              <Text style={styles.whereToText}>Where to?</Text>
            </View>
            <TouchableOpacity style={styles.notifButton}>
              <Text style={styles.notifIcon}>🔔</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Location Input Card (overlapping header) */}
        <View style={styles.cardContainer}>
          <View style={styles.locationCard}>
            {/* Pickup Search */}
            <TouchableOpacity 
              style={[styles.searchBar, { marginBottom: 12, backgroundColor: Colors.grey[100] }]} 
              onPress={handleSearchPickup} 
              activeOpacity={0.7}
            >
              <View style={styles.greenDot} />
              <Text
                style={[styles.searchText, { fontSize: 14, fontWeight: '500' }]}
                numberOfLines={1}
              >
                {isLocating ? 'Detecting...' : pickupAddress}
              </Text>
              {isLocating && <ActivityIndicator size="small" color={Colors.primary} style={{ marginLeft: 8 }} />}
              {!isLocating && <Text style={{ fontSize: 16, marginLeft: 8 }}>📍</Text>}
            </TouchableOpacity>

            {/* Destination Search */}
            <TouchableOpacity style={styles.searchBar} onPress={handleSearchDestination} activeOpacity={0.7}>
              <View style={styles.redDot} />
              <Text
                style={[styles.searchText, !destinationAddress && styles.searchPlaceholder]}
                numberOfLines={1}
              >
                {destinationAddress || 'Where to?'}
              </Text>
              <View style={styles.searchDivider} />
              <TouchableOpacity onPress={() => Alert.alert('Coming soon', 'Voice search coming soon!')}>
                <Text style={styles.micIcon}>🎤</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          </View>
        </View>

        {/* Quick Place Categories */}
        {/* <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesRow}
        >
          {categories.map((cat, idx) => (
            <TouchableOpacity 
              key={idx} 
              style={styles.categoryCard}
              onPress={() => handleQuickSelect(cat)}
            >
              <View style={[styles.categoryIconBg, { backgroundColor: cat.color + '20' }]}>
                <Text style={styles.categoryIcon}>{cat.icon}</Text>
              </View>
              <Text style={styles.categoryLabel} numberOfLines={1}>{cat.label}</Text>
              {cat.address && <View style={styles.activeDot} />}
            </TouchableOpacity>
          ))}
        </ScrollView> */}

        {/* Ride Now Button */}
        {destinationAddress ? (
          <View style={styles.rideButtonContainer}>
            <TouchableOpacity style={styles.rideButton} onPress={handleGoToFare} activeOpacity={0.8}>
              <Text style={styles.rideButtonText}>🚗 Find Rides</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionGrid}>
            {[
              { icon: '📋', label: 'My Rides', onPress: () => router.push('/(customer)/rides') },
              { icon: '💳', label: 'Wallet', onPress: () => router.push('/(customer)/wallet') },
              /* { icon: '🛡️', label: 'Safety', onPress: () => router.push('/(customer)/safety') }, */
              { icon: '⚙️', label: 'Profile', onPress: () => router.push('/(customer)/profile') },
            ].map((action, idx) => (
              <TouchableOpacity key={idx} style={styles.actionCard} onPress={action.onPress}>
                <Text style={styles.actionIcon}>{action.icon}</Text>
                <Text style={styles.actionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Promo Banner */}
        {/* <View style={styles.promoBanner}>
          <View style={styles.promoContent}>
            <Text style={styles.promoTitle}>🎉 First Ride Free!</Text>
            <Text style={styles.promoText}>Get 20% off on your first ride with ARA</Text>
          </View>
          <TouchableOpacity style={styles.promoButton}>
            <Text style={styles.promoButtonText}>Apply</Text>
          </TouchableOpacity>
        </View> */}

        {/* Active Ride Overlay */}
        {user.activeRide && (user.activeRide.status !== RideStatus.COMPLETED || user.ratings.length === 0) && (
          <View style={styles.activeRideOverlay}>
            <View style={styles.activeRideHeader}>
              <View style={[
                styles.statusBadge, 
                { backgroundColor: 
                  user.activeRide.status === RideStatus.PENDING ? 'rgba(255, 152, 0, 0.15)' : // Orange
                  user.activeRide.status === RideStatus.ACCEPTED || user.activeRide.status === RideStatus.ARRIVED ? 'rgba(33, 150, 243, 0.15)' : // Blue
                  user.activeRide.status === RideStatus.STARTED ? 'rgba(76, 175, 80, 0.15)' : // Green
                  'rgba(244, 67, 54, 0.15)' // Red (Cancelled/Completed)
                }
              ]}>
                <Text style={[
                  styles.statusText,
                  { color: 
                    user.activeRide.status === RideStatus.PENDING ? '#EF6C00' : 
                    user.activeRide.status === RideStatus.ACCEPTED || user.activeRide.status === RideStatus.ARRIVED ? '#1976D2' : 
                    user.activeRide.status === RideStatus.STARTED ? '#2E7D32' : 
                    Colors.primary 
                  }
                ]}>
                  {user.activeRide.status === RideStatus.PENDING ? '🔍 Waiting for Partner Confirmation' : 
                   user.activeRide.status === RideStatus.ACCEPTED ? '🚕 Partner Confirmed' :
                   user.activeRide.status === RideStatus.ARRIVED ? '📍 Arrived' :
                   user.activeRide.status === RideStatus.STARTED ? '🛣️ Live Tracking' : 
                   user.activeRide.status === RideStatus.CANCELLED ? '❌ Cancelled' : '✅ Completed'}
                </Text>
              </View>
              <TouchableOpacity onPress={() => router.push('/(customer)/rides')}>
                <Text style={styles.detailsLink}>Details ›</Text>
              </TouchableOpacity>
            </View>

            {user.activeRide.partner ? (
              <View style={styles.partnerInfoRow}>
                <Image 
                  source={{ uri: user.activeRide.partner.profileImage || 'https://via.placeholder.com/100' }} 
                  style={styles.partnerAvatar}
                />
                <View style={styles.partnerTextCol}>
                  <Text style={styles.partnerName}>{user.activeRide.partner.name}</Text>
                  <Text style={styles.vehicleInfo}>
                    {user.activeRide.vehicle?.vehicleModel} • {user.activeRide.vehicle?.registrationNumber}
                  </Text>
                </View>
                <TouchableOpacity 
                  style={styles.callButton}
                  onPress={() => Alert.alert('Calling', `Calling ${user.activeRide?.partner?.phone}`)}
                >
                  <Text style={styles.callIcon}>📞</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.searchingRow}>
                <ActivityIndicator color={Colors.primary} size="small" />
                <Text style={styles.searchingText}>Finding the best captain for you...</Text>
              </View>
            )}

            {user.activeRide.status !== 'STARTED' && user.activeRide.status !== 'COMPLETED' && (
              <TouchableOpacity 
                style={styles.cancelLink}
                onPress={() => {
                  Alert.alert(
                    'Cancel Ride?',
                    'Are you sure you want to cancel this ride request?',
                    [
                      { text: 'No', style: 'cancel' },
                      { text: 'Yes, Cancel', style: 'destructive', onPress: () => user.cancelRide(user.activeRide!.id) }
                    ]
                  );
                }}
              >
                <Text style={styles.cancelLinkText}>Cancel Ride</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Logout */}
        <TouchableOpacity style={styles.logoutRow} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  // Header
  header: {
    paddingTop: 20,
    paddingHorizontal: 24,
    paddingBottom: 40,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuIcon: {
    color: Colors.black,
    fontSize: 20,
  },
  headerTextCol: {
    flex: 1,
    marginLeft: 16,
  },
  welcomeText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    fontWeight: '500',
  },
  whereToText: {
    color: Colors.black,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 1.2,
    marginTop: 4,
  },
  notifButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  notifIcon: {
    fontSize: 20,
  },
  // Location card
  cardContainer: {
    paddingHorizontal: 20,
    marginTop: -20,
  },
  locationCard: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 8,
  },
  redDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
    marginRight: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.grey[100],
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  searchIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  searchText: {
    flex: 1,
    color: Colors.black,
    fontSize: 16,
    fontWeight: '600',
  },
  searchPlaceholder: {
    color: Colors.grey[500],
    fontWeight: '400',
  },
  searchDivider: {
    width: 1,
    height: 24,
    backgroundColor: Colors.grey[300],
    marginHorizontal: 8,
  },
  micIcon: {
    fontSize: 20,
  },
  pickupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    paddingLeft: 4,
  },
  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.green,
    marginRight: 12,
  },
  pickupText: {
    flex: 1,
    color: Colors.grey[600],
    fontSize: 14,
    marginLeft: 12,
  },
  locationPinIcon: {
    fontSize: 14,
  },
  // Categories
  categoriesRow: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 8,
    gap: 12,
  },
  categoryCard: {
    alignItems: 'center',
    width: 72,
  },
  categoryIconBg: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryIcon: {
    fontSize: 24,
  },
  categoryLabel: {
    color: Colors.grey[600],
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.primary,
    marginTop: 2,
  },
  // Ride button
  rideButtonContainer: {
    paddingHorizontal: 20,
    marginTop: 16,
  },
  rideButton: {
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
  rideButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 1,
  },
  // Quick actions
  quickActions: {
    paddingHorizontal: 20,
    marginTop: 32,
  },
  sectionTitle: {
    color: Colors.black,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    width: '47%',
    backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.grey[200],
    padding: 20,
    alignItems: 'center',
  },
  actionIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  actionLabel: {
    color: Colors.black,
    fontSize: 14,
    fontWeight: '600',
  },
  // Promo
  promoBanner: {
    marginHorizontal: 20,
    marginTop: 24,
    backgroundColor: 'rgba(244, 67, 54, 0.08)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(244, 67, 54, 0.2)',
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  promoContent: {
    flex: 1,
  },
  promoTitle: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '700',
  },
  promoText: {
    color: Colors.grey[600],
    fontSize: 13,
    marginTop: 4,
  },
  promoButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: Colors.primary,
    borderRadius: 12,
  },
  promoButtonText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 14,
  },
  // Logout
  logoutRow: {
    alignItems: 'center',
    marginVertical: 32,
  },
  logoutText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '700',
  },
  // Active Ride Overlay
  activeRideOverlay: {
    marginHorizontal: 20,
    marginTop: 24,
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 8,
    borderWidth: 1,
    borderColor: Colors.grey[200],
  },
  activeRideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusBadge: {
    backgroundColor: 'rgba(244, 67, 54, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  detailsLink: {
    color: Colors.grey[600],
    fontSize: 13,
    fontWeight: '600',
  },
  partnerInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  partnerAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.grey[200],
  },
  partnerTextCol: {
    flex: 1,
    marginLeft: 12,
  },
  partnerName: {
    color: Colors.black,
    fontSize: 16,
    fontWeight: '700',
  },
  vehicleInfo: {
    color: Colors.grey[600],
    fontSize: 12,
    marginTop: 2,
  },
  callButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.green + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  callIcon: {
    fontSize: 18,
  },
  searchingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  searchingText: {
    color: Colors.grey[600],
    fontSize: 14,
    marginLeft: 12,
    fontWeight: '500',
  },
  cancelLink: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.grey[200],
    alignItems: 'center',
  },
  cancelLinkText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
});
