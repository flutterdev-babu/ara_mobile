import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useUser } from '../../context/UserContext';
import { Colors } from '../../constants/colors';

export default function RidesScreen() {
  const router = useRouter();
  const { rideHistory, isLoading, fetchRideHistory } = useUser();

  useEffect(() => {
    fetchRideHistory();
  }, []);

  const renderRideItem = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.rideCard} activeOpacity={0.7}>
      <View style={styles.rideHeader}>
        <Text style={styles.rideDate}>
          {new Date(item.createdAt).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
        </Text>
        <View style={[
          styles.statusBadge, 
          { 
            backgroundColor: 
              item.status === 'COMPLETED' ? '#E8F5E9' : 
              item.status === 'CANCELLED' ? '#FFEBEE' : 
              item.status === 'PENDING' || item.status === 'WAITING_FOR_PARTNER' ? '#FFF3E0' : 
              '#E3F2FD' 
          }
        ]}>
          <Text style={[
            styles.statusText, 
            { 
              color: 
                item.status === 'COMPLETED' ? '#2E7D32' : 
                item.status === 'CANCELLED' ? '#C62828' : 
                item.status === 'PENDING' || item.status === 'WAITING_FOR_PARTNER' ? '#EF6C00' : 
                '#1565C0' 
            }
          ]}>
            {item.status === 'PENDING' ? 'Waiting for Partner' : 
             item.status === 'ACCEPTED' ? 'Partner Confirmed' :
             item.status === 'ARRIVED' ? 'Partner Arrived' :
             item.status === 'STARTED' ? 'Live Tracking' : 
             item.status}
          </Text>
        </View>
      </View>
      
      <View style={styles.locationContainer}>
        <View style={styles.dotLineContainer}>
          <View style={styles.greenDot} />
          <View style={styles.dottedLine} />
          <View style={styles.redDot} />
        </View>
        <View style={styles.addressContainer}>
          <Text style={styles.addressText} numberOfLines={1}>{item.pickupAddress}</Text>
          <View style={{ height: 20 }} />
          <Text style={styles.addressText} numberOfLines={1}>{item.dropAddress}</Text>
        </View>
      </View>

      <View style={styles.rideFooter}>
        <Text style={styles.vehicleType}>{item.vehicleType?.name || 'Ride'}</Text>
        <Text style={styles.rideFare}>₹{item.fare || 0}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Rides</Text>
        <View style={{ width: 40 }} />
      </View>

      {isLoading && rideHistory.length === 0 ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Fetching your rides...</Text>
        </View>
      ) : (
        <FlatList
          data={rideHistory}
          keyExtractor={(item) => item.id}
          renderItem={renderRideItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.centered}>
              <Text style={styles.emptyIcon}>🚗</Text>
              <Text style={styles.emptyTitle}>No rides yet</Text>
              <Text style={styles.emptySubtitle}>Your completed and upcoming rides will appear here.</Text>
              <TouchableOpacity style={styles.bookButton} onPress={() => router.push('/(customer)')}>
                <Text style={styles.bookButtonText}>Book Now</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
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
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.grey[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 20,
    color: Colors.black,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.black,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 12,
    color: Colors.grey[600],
    fontSize: 14,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  rideCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.grey[100],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  rideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  rideDate: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.grey[800],
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  locationContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  dotLineContainer: {
    width: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.green,
  },
  redDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  dottedLine: {
    width: 1,
    flex: 1,
    backgroundColor: Colors.grey[300],
    marginVertical: 4,
  },
  addressContainer: {
    flex: 1,
  },
  addressText: {
    fontSize: 14,
    color: Colors.grey[700],
    fontWeight: '500',
  },
  rideFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.grey[100],
    paddingTop: 12,
  },
  vehicleType: {
    fontSize: 13,
    color: Colors.grey[600],
    fontWeight: '600',
  },
  rideFare: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.black,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.black,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.grey[600],
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  bookButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 16,
  },
  bookButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});
