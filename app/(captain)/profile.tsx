import React, { useEffect, useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Image,
  ActivityIndicator, ScrollView, Alert, Modal, TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';
import { useCaptain } from '../../context/CaptainContext';
import * as Storage from '../../services/storage';
import * as ProfileRepo from '../../repositories/profile.repository';

export default function CaptainProfileScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const captain = useCaptain();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const result = await ProfileRepo.getProfile();
      if (result.success && result.data) {
        setProfile(result.data);
      } else {
        Alert.alert('Error', result.message || 'Could not load profile');
      }
    } catch (e) {
      console.warn('Could not load profile', e);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (newPassword.length < 6) {
      Alert.alert('Invalid Password', 'Password must be at least 6 characters');
      return;
    }
    setIsUpdatingPassword(true);
    // Assuming CaptainContext has updatePassword or use UserRepo (Captains are also users in DB)
    const success = await captain.updatePassword(newPassword);
    setIsUpdatingPassword(false);
    if (success) {
      Alert.alert('Success', 'Password updated successfully');
      setShowPasswordModal(false);
      setNewPassword('');
    } else {
      Alert.alert('Error', captain.error || 'Failed to update password');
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

  if (!profile) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <Text style={{ fontSize: 16, color: Colors.grey[600] }}>Could not load profile.</Text>
          <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 16 }}>
            <Text style={{ color: Colors.primary, fontWeight: '700' }}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const vehicle = profile.vehicle;
  const vendor = profile.vendor;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Captain Profile</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.avatarContainer}>
            {profile.profileImage ? (
              <Image source={{ uri: profile.profileImage }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarLetter}>
                  {profile.firstName?.charAt(0)?.toUpperCase() || '👤'}
                </Text>
              </View>
            )}
            <View style={styles.onlineDot}>
              <View style={[styles.onlineDotInner, profile.isOnline ? styles.dotOnline : styles.dotOffline]} />
            </View>
          </View>

          <Text style={styles.heroName}>{profile.name || `${profile.firstName} ${profile.lastName}`}</Text>
          <Text style={styles.heroId}>ID: {profile.customId}</Text>

          <View style={styles.badgeRow}>
            <StatusBadge label={profile.status} active={profile.status === 'ACTIVE'} />
            <StatusBadge label={profile.verificationStatus} active={profile.verificationStatus === 'VERIFIED'} />
            <StatusBadge label={profile.isOnline ? 'Online' : 'Offline'} active={profile.isOnline} />
          </View>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>⭐ {profile.rating ?? 0}</Text>
              <Text style={styles.statLabel}>Rating</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>₹{profile.totalEarnings?.toLocaleString('en-IN') ?? '0'}</Text>
              <Text style={styles.statLabel}>Earnings</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{profile._count?.rides ?? 0}</Text>
              <Text style={styles.statLabel}>Total Rides</Text>
            </View>
          </View>
          {/* Security */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🔒 Security</Text>
            <TouchableOpacity 
              style={styles.cardAction}
              onPress={() => setShowPasswordModal(true)}
            >
              <Text style={styles.infoIcon}>🔑</Text>
              <Text style={styles.actionText}>Change Password</Text>
              <Text style={styles.paymentArrow}>›</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Personal Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Personal Information</Text>
          <View style={styles.card}>
            <InfoRow icon="👤" label="First Name" value={profile.firstName} />
            <InfoRow icon="👤" label="Last Name" value={profile.lastName} />
            <InfoRow icon="📞" label="Phone" value={profile.phone} />
            <InfoRow icon="📧" label="Email" value={profile.email} />
            <InfoRow icon="🎂" label="Date of Birth" value={formatDate(profile.dateOfBirth)} />
            <InfoRow icon="⚧" label="Gender" value={profile.gender} />
            <InfoRow icon="📍" label="Local Address" value={profile.localAddress} />
            <InfoRow icon="🏠" label="Permanent Address" value={profile.permanentAddress} />
          </View>
        </View>

        {/* License & Documents */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🪪 License & Documents</Text>
          <View style={styles.card}>
            <InfoRow icon="🪪" label="License Number" value={profile.licenseNumber} />
            <InfoRow icon="✅" label="Has License" value={profile.hasLicense ? 'Yes' : 'No'} />
            <InfoRow icon="🆔" label="PAN Number" value={profile.panNumber} />
            <InfoRow icon="🆔" label="Aadhaar Number" value={profile.aadhaarNumber} />
          </View>
          {profile.licenseImage && (
            <View style={styles.docImageContainer}>
              <Text style={styles.docImageLabel}>Driving License</Text>
              <Image source={{ uri: profile.licenseImage }} style={styles.docImage} resizeMode="cover" />
            </View>
          )}
        </View>

        {/* Vehicle Information */}
        {vehicle && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🚗 Vehicle Information</Text>
            <TouchableOpacity 
              style={styles.card}
              onPress={() => router.push('/(captain)/vehicle')}
            >
              <InfoRow icon="🚗" label="Model" value={vehicle.vehicleModel} />
              <InfoRow icon="🔢" label="Registration" value={vehicle.registrationNumber} />
              <InfoRow icon="🏷️" label="Category" value={vehicle.vehicleType?.displayName || vehicle.vehicleType?.name} />
              <View style={{ padding: 12, alignItems: 'center' }}>
                <Text style={{ color: Colors.primary, fontWeight: '700' }}>View Full Details ›</Text>
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Vendor Information */}
        {vendor && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🏢 Fleet Owner</Text>
            <View style={styles.card}>
              <InfoRow icon="👤" label="Name" value={vendor.name} />
              <InfoRow icon="🏢" label="Company" value={vendor.companyName} />
              <InfoRow icon="🔑" label="Vendor ID" value={vendor.customId} />
            </View>
          </View>
        )}

        {/* Bank Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏦 Bank Details</Text>
          <View style={styles.card}>
            <InfoRow icon="👤" label="Account Holder" value={profile.accountHolderName} />
            <InfoRow icon="🏦" label="Bank Name" value={profile.bankName} />
            <InfoRow icon="💳" label="Account Number" value={profile.accountNumber} />
            <InfoRow icon="🔗" label="IFSC Code" value={profile.ifscCode} />
          </View>
        </View>

        {/* Account Info */}
        <View style={[styles.section, { marginBottom: 40 }]}>
          <Text style={styles.sectionTitle}>⚙️ Account</Text>
          <View style={styles.card}>
            <InfoRow icon="📅" label="Joined" value={formatDate(profile.createdAt)} />
            <InfoRow icon="🔄" label="Last Updated" value={formatDate(profile.updatedAt)} />
            <InfoRow icon="🚘" label="Own Vehicle" value={profile.hasOwnVehicle ? `${profile.ownVehicleModel} (${profile.ownVehicleNumber})` : 'No'} />
          </View>
        </View>

        {/* Change Password Modal */}
        <Modal
          visible={showPasswordModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowPasswordModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Change Password</Text>
              <Text style={styles.modalSubtitle}>Enter your new password (min. 6 chars)</Text>
              
              <TextInput
                style={styles.modalInput}
                placeholder="New Password"
                placeholderTextColor={Colors.grey[500]}
                secureTextEntry
                value={newPassword}
                onChangeText={setNewPassword}
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.cancelButton]} 
                  onPress={() => setShowPasswordModal(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.confirmButton]} 
                  onPress={handleChangePassword}
                  disabled={isUpdatingPassword}
                >
                  {isUpdatingPassword ? (
                    <ActivityIndicator color={Colors.white} size="small" />
                  ) : (
                    <Text style={styles.confirmButtonText}>Update</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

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
  heroCard: {
    backgroundColor: Colors.white, marginHorizontal: 16, marginTop: 16,
    borderRadius: 20, padding: 24, alignItems: 'center',
    elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 8,
  },
  avatarContainer: { position: 'relative', marginBottom: 12 },
  avatarImage: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: Colors.primary },
  avatar: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: 'rgba(244,67,54,0.1)', justifyContent: 'center', alignItems: 'center',
    borderWidth: 3, borderColor: Colors.primary,
  },
  avatarLetter: { fontSize: 40, color: Colors.primary, fontWeight: 'bold' },
  onlineDot: {
    position: 'absolute', bottom: 4, right: 4, width: 22, height: 22,
    borderRadius: 11, backgroundColor: Colors.white, justifyContent: 'center', alignItems: 'center',
  },
  onlineDotInner: { width: 14, height: 14, borderRadius: 7 },
  dotOnline: { backgroundColor: '#22c55e' },
  dotOffline: { backgroundColor: '#999' },
  heroName: { fontSize: 22, fontWeight: '800', color: Colors.black, marginBottom: 4 },
  heroId: { fontSize: 14, color: Colors.grey[500], fontWeight: '600', marginBottom: 12 },
  badgeRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  badge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  badgeActive: { backgroundColor: 'rgba(34,197,94,0.12)' },
  badgeInactive: { backgroundColor: 'rgba(239,68,68,0.1)' },
  badgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  badgeTextActive: { color: '#16a34a' },
  badgeTextInactive: { color: '#dc2626' },
  statsRow: {
    flexDirection: 'row', alignItems: 'center', width: '100%',
    backgroundColor: '#f8f9ff', borderRadius: 14, paddingVertical: 16, paddingHorizontal: 8,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 16, fontWeight: '800', color: Colors.black, marginBottom: 4 },
  statLabel: { fontSize: 11, color: Colors.grey[500], fontWeight: '600' },
  statDivider: { width: 1, height: 32, backgroundColor: '#e0e0e0' },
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
  cardAction: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4,
  },
  actionText: {
    flex: 1,
    color: Colors.black,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 12,
  },
  paymentArrow: {
    color: Colors.grey[400],
    fontSize: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    elevation: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.black,
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: Colors.grey[500],
    marginBottom: 24,
    textAlign: 'center',
  },
  modalInput: {
    width: '100%',
    height: 54,
    borderWidth: 1,
    borderColor: Colors.grey[200],
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: Colors.black,
    backgroundColor: '#F9F9F9',
    marginBottom: 24,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: Colors.grey[100],
  },
  confirmButton: {
    backgroundColor: Colors.primary,
  },
  cancelButtonText: {
    color: Colors.grey[600],
    fontWeight: '700',
  },
  confirmButtonText: {
    color: Colors.white,
    fontWeight: '700',
  },
});
