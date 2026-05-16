/**
 * Location Search Screen
 * Converted from Flutter: lib/src/home/location_search_screen.dart
 * - Search input with debounced Google Places autocomplete
 * - Use current location option
 * - Prediction results list
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors } from '../../constants/colors';
import * as PlacesService from '../../services/places';
import { PlacePrediction } from '../../services/places';

export default function LocationSearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    type: string;
    pickupLat: string;
    pickupLng: string;
  }>();

  const [query, setQuery] = useState('');
  const [predictions, setPredictions] = useState<PlacePrediction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<TextInput>(null);

  const title = params.type === 'pickup' ? 'Select Pickup Location' : 'Select Destination';

  useEffect(() => {
    // Auto-focus
    setTimeout(() => inputRef.current?.focus(), 300);
  }, []);

  const handleSearch = useCallback((text: string) => {
    setQuery(text);
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!text.trim()) {
      setPredictions([]);
      return;
    }

    setIsLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const currentLat = params.pickupLat ? Number(params.pickupLat) : undefined;
        const currentLng = params.pickupLng ? Number(params.pickupLng) : undefined;

        const results = await PlacesService.getPlacePredictions({
          query: text,
          currentLat,
          currentLng,
        });
        setPredictions(results);
      } catch {
        setPredictions([]);
      }
      setIsLoading(false);
    }, 500);
  }, [params.pickupLat, params.pickupLng]);

  const handleSelectPrediction = async (prediction: PlacePrediction) => {
    // If prediction already has coordinates (from Nominatim)
    if (prediction.latitude != null && prediction.longitude != null) {
      returnResult({
        address: prediction.fullDescription || prediction.mainText,
        latitude: prediction.latitude,
        longitude: prediction.longitude,
      });
      return;
    }

    // Otherwise fetch details from Google
    setIsLoading(true);
    try {
      const details = await PlacesService.getPlaceDetails(prediction.placeId);
      if (details) {
        returnResult({
          address: prediction.fullDescription || prediction.mainText,
          latitude: details.latitude,
          longitude: details.longitude,
        });
      } else {
        Alert.alert('Error', 'Failed to get location details');
      }
    } catch {
      Alert.alert('Error', 'Failed to get location details');
    }
    setIsLoading(false);
  };

  const returnResult = (result: PlacesService.LocationResult) => {
    // Navigate back and pass the result via URL params
    // The home screen will read these params
    if (params.type === 'pickup') {
      router.navigate({
        pathname: '/(customer)',
        params: {
          pickupAddress: result.address,
          pickupLat: String(result.latitude),
          pickupLng: String(result.longitude),
        },
      });
    } else {
      router.navigate({
        pathname: '/(customer)',
        params: {
          destinationAddress: result.address,
          destinationLat: String(result.latitude),
          destinationLng: String(result.longitude),
        },
      });
    }
  };

  const renderPrediction = ({ item }: { item: PlacePrediction }) => (
    <TouchableOpacity
      style={styles.predictionRow}
      onPress={() => handleSelectPrediction(item)}
      disabled={isLoading}
    >
      <View style={styles.predictionIcon}>
        <Text style={{ fontSize: 16 }}>📍</Text>
      </View>
      <View style={styles.predictionText}>
        <Text style={styles.predictionMain} numberOfLines={1}>
          {item.mainText}
        </Text>
        <Text style={styles.predictionSecondary} numberOfLines={1}>
          {item.secondaryText}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{title}</Text>
        <View style={{ width: 48 }} />
      </View>

      {/* Search Input */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputWrapper}>
          <Text style={styles.searchInputIcon}>🔍</Text>
          <TextInput
            ref={inputRef}
            style={styles.searchInput}
            value={query}
            onChangeText={handleSearch}
            placeholder="Search for a location..."
            placeholderTextColor={Colors.grey[500]}
            returnKeyType="search"
          />
          {query ? (
            <TouchableOpacity onPress={() => { setQuery(''); setPredictions([]); }}>
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Current Location Option */}
      <TouchableOpacity style={styles.currentLocationRow} onPress={() => {
        Alert.alert('GPS', 'Location detection requires expo-location in a development build. Using placeholder.');
      }}>
        <View style={styles.currentLocationIcon}>
          <Text style={{ fontSize: 18 }}>📍</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.currentLocationTitle}>Use Current Location</Text>
          <Text style={styles.currentLocationSub}>Your GPS location</Text>
        </View>
        <Text style={{ color: Colors.grey[700] }}>›</Text>
      </TouchableOpacity>

      {/* Loading */}
      {isLoading && (
        <View style={styles.loadingRow}>
          <ActivityIndicator color={Colors.primary} size="small" />
        </View>
      )}

      {/* Predictions */}
      <FlatList
        data={predictions}
        keyExtractor={(item, idx) => item.placeId || String(idx)}
        renderItem={renderPrediction}
        contentContainerStyle={{ paddingHorizontal: 16 }}
        ListEmptyComponent={
          query && !isLoading ? (
            <Text style={styles.emptyText}>No results found</Text>
          ) : null
        }
      />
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
    color: Colors.black,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  // Search
  searchContainer: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  searchInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 50,
    borderWidth: 1,
    borderColor: Colors.grey[200],
  },
  searchInputIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: Colors.black,
    fontSize: 16,
  },
  clearIcon: {
    color: Colors.grey[600],
    fontSize: 16,
    padding: 4,
  },
  // Current location
  currentLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    padding: 16,
    backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(244, 67, 54, 0.3)',
    marginBottom: 8,
  },
  currentLocationIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: 'rgba(244, 67, 54, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  currentLocationTitle: {
    color: Colors.black,
    fontSize: 16,
    fontWeight: '600',
  },
  currentLocationSub: {
    color: Colors.grey[700],
    fontSize: 13,
  },
  // Loading
  loadingRow: {
    padding: 16,
    alignItems: 'center',
  },
  // Predictions
  predictionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.grey[800],
  },
  predictionIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: Colors.grey[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  predictionText: {
    flex: 1,
  },
  predictionMain: {
    color: Colors.black,
    fontSize: 15,
    fontWeight: '500',
  },
  predictionSecondary: {
    color: Colors.grey[700],
    fontSize: 13,
    marginTop: 2,
  },
  emptyText: {
    color: Colors.grey[700],
    textAlign: 'center',
    marginTop: 32,
    fontSize: 15,
  },
});
