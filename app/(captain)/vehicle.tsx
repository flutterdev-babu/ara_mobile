import React, { useEffect, useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Image,
  ActivityIndicator, ScrollView, Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/colors';
import * as ProfileRepo from '../../repositories/profile.repository';

export default function VehicleScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [vehicle, setVehicle] = useState<any>(null);
  const [partner, setPartner] = useState<any>(null);

  useEffect(() => {
    fetchVehicle();
  }, []);

  const fetchVehicle = async () => {
    try {
      const result = await ProfileRepo.getProfile();
      if (result.success && result.data) {
        setVehicle(result.data.vehicle || null);
        setPartner(result.data);
      }
    } catch (e) {
      console.warn('Could not load vehicle data', e);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  };

  const StatusBadge = ({ label, active }: { label: string; active: boolean }) => (
    <View style={[styles.badge, active ? styles.badgeActive : styles.badgeInactive]}>
      <Text style={[styles.badgeText, active ? styles.badgeTextActive : styles.badgeTextInactive]}>
        {label}
      </Text>
    </View>
  );

  const InfoRow = ({ icon, label, value }: { icon: string; label: string; value: string | null | undefined }) => (
    <View style={styles.infoRow}>
      <Text style={styles.infoIcon}>{icon}</Text>
      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value || 'N/A'}</Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!vehicle) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Vehicle Details</Text>
          <View style={{ width: 44 }} />
        </View>
        <View style={styles.center}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>🚗</Text>
          <Text style={{ fontSize: 18, fontWeight: '700', color: Colors.black, marginBottom: 6 }}>No Vehicle Found</Text>
          <Text style={{ fontSize: 14, color: Colors.grey[500], textAlign: 'center', paddingHorizontal: 40 }}>
            No vehicle is currently assigned to your account.
          </Text>
          <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20 }}>
            <Text style={{ color: Colors.primary, fontWeight: '700', fontSize: 15 }}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const vehicleType = vehicle.vehicleType;
  const vendor = vehicle.vendor;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Vehicle Details</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.vehicleIconContainer}>
            <Text style={styles.vehicleIcon}>🚗</Text>
          </View>
          <Text style={styles.heroModel}>{vehicle.vehicleModel || 'Unknown Vehicle'}</Text>
          <Text style={styles.heroReg}>{vehicle.registrationNumber || ''}</Text>
          <Text style={styles.heroId}>ID: {vehicle.customId}</Text>

          <View style={styles.badgeRow}>
            <StatusBadge label={vehicle.status || 'UNKNOWN'} active={vehicle.status === 'ACTIVE'} />
            <StatusBadge label={vehicle.verificationStatus || 'UNVERIFIED'} active={vehicle.verificationStatus === 'VERIFIED'} />
            {vehicle.isAvailable && <StatusBadge label="Available" active={true} />}
          </View>
        </View>

        {/* Vehicle Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🚗 Vehicle Information</Text>
          <View style={styles.card}>
            <InfoRow icon="🚗" label="Model" value={vehicle.vehicleModel} />
            <InfoRow icon="🔢" label="Registration Number" value={vehicle.registrationNumber} />
            <InfoRow icon="🎨" label="Color" value={vehicle.color} />
            <InfoRow icon="⛽" label="Fuel Type" value={vehicle.fuelType} />
            <InfoRow icon="💺" label="Seating Capacity" value={vehicle.seatingCapacity?.toString()} />
            <InfoRow icon="🏎️" label="Speed Governor" value={vehicle.speedGovernor ? 'Yes' : 'No'} />
          </View>
        </View>

        {/* Vehicle Type */}
        {vehicleType && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🏷️ Vehicle Category</Text>
            <View style={styles.card}>
              <InfoRow icon="🏷️" label="Type" value={vehicleType.name} />
              <InfoRow icon="📝" label="Display Name" value={vehicleType.displayName} />
              <InfoRow icon="📂" label="Category" value={vehicleType.category} />
            </View>
          </View>
        )}

        {/* Registration & Insurance */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📄 Registration & Insurance</Text>
          <View style={styles.card}>
            <InfoRow icon="📋" label="RC Number" value={vehicle.rcNumber} />
            <InfoRow icon="🔖" label="Chassis Number" value={vehicle.chassisNumber} />
            <InfoRow icon="🛡️" label="Insurance Number" value={vehicle.insuranceNumber} />
            <InfoRow icon="📅" label="Insurance Expiry" value={formatDate(vehicle.insuranceExpiryDate)} />
            <InfoRow icon="📅" label="RTO Tax Expiry" value={formatDate(vehicle.rtoTaxExpiryDate)} />
          </View>

          {vehicle.rcPhoto && (
            <View style={styles.docImageContainer}>
              <Text style={styles.docImageLabel}>RC Document</Text>
              <Image source={{ uri: vehicle.rcPhoto }} style={styles.docImage} resizeMode="cover" />
            </View>
          )}
          {vehicle.insurancePhoto && (
            <View style={styles.docImageContainer}>
              <Text style={styles.docImageLabel}>Insurance Document</Text>
              <Image source={{ uri: vehicle.insurancePhoto }} style={styles.docImage} resizeMode="cover" />
            </View>
          )}
        </View>

        {/* Fleet Owner / Vendor */}
        {vendor && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🏢 Fleet Owner</Text>
            <View style={styles.card}>
              <InfoRow icon="👤" label="Owner Name" value={vendor.name} />
              <InfoRow icon="🏢" label="Company" value={vendor.companyName} />
              <InfoRow icon="📞" label="Phone" value={vendor.phone} />
              <InfoRow icon="🔑" label="Vendor ID" value={vendor.customId} />
            </View>
          </View>
        )}

        {/* Own Vehicle Info (if applicable) */}
        {partner?.hasOwnVehicle && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🚘 Own Vehicle</Text>
            <View style={styles.card}>
              <InfoRow icon="🔢" label="Vehicle Number" value={partner.ownVehicleNumber} />
              <InfoRow icon="🚗" label="Vehicle Model" value={partner.ownVehicleModel} />
            </View>
          </View>
        )}

        {/* Timestamps */}
        <View style={[styles.section, { marginBottom: 40 }]}>
          <Text style={styles.sectionTitle}>⏱️ Timeline</Text>
          <View style={styles.card}>
            <InfoRow icon="📅" label="Registered On" value={formatDate(vehicle.createdAt)} />
            <InfoRow icon="🔄" label="Last Updated" value={formatDate(vehicle.updatedAt)} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14, backgroundColor: Colors.white,
    borderBottomWidth: 1, borderBottomColor: '#eee',
  },
  backButton: { padding: 8, marginLeft: -8 },
  backButtonText: { fontSize: 24, color: Colors.black, fontWeight: '500' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: Colors.black },

  // Hero Card
  heroCard: {
    backgroundColor: Colors.white, marginHorizontal: 16, marginTop: 16,
    borderRadius: 20, padding: 24, alignItems: 'center',
    elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 8,
  },
  vehicleIconContainer: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: 'rgba(244,67,54,0.08)', justifyContent: 'center', alignItems: 'center',
    marginBottom: 14,
  },
  vehicleIcon: { fontSize: 40 },
  heroModel: { fontSize: 22, fontWeight: '800', color: Colors.black, marginBottom: 4 },
  heroReg: { fontSize: 18, fontWeight: '700', color: Colors.primary, marginBottom: 4, letterSpacing: 1 },
  heroId: { fontSize: 13, color: Colors.grey[500], fontWeight: '600', marginBottom: 14 },

  // Badges
  badgeRow: { flexDirection: 'row', gap: 8 },
  badge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  badgeActive: { backgroundColor: 'rgba(34,197,94,0.12)' },
  badgeInactive: { backgroundColor: 'rgba(239,68,68,0.1)' },
  badgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  badgeTextActive: { color: '#16a34a' },
  badgeTextInactive: { color: '#dc2626' },

  // Sections
  section: { marginHorizontal: 16, marginTop: 20 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: Colors.black, marginBottom: 10 },

  card: {
    backgroundColor: Colors.white, borderRadius: 16, padding: 4,
    elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4,
  },

  infoRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 12,
    paddingHorizontal: 14, borderBottomWidth: 0.5, borderBottomColor: '#f0f0f0',
  },
  infoIcon: { fontSize: 18, marginRight: 12, width: 24, textAlign: 'center' },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 12, color: Colors.grey[400], fontWeight: '600', marginBottom: 2 },
  infoValue: { fontSize: 15, color: Colors.black, fontWeight: '500' },

  docImageContainer: {
    backgroundColor: Colors.white, borderRadius: 16, marginTop: 10, overflow: 'hidden',
    elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4,
  },
  docImageLabel: {
    fontSize: 13, fontWeight: '700', color: Colors.grey[600],
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8,
  },
  docImage: { width: '100%', height: 180, borderBottomLeftRadius: 16, borderBottomRightRadius: 16 },
});
