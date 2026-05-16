import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Image,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/colors';
import * as CaptainRepo from '../../repositories/captain.repository';
import * as ProfileRepo from '../../repositories/profile.repository';

export default function DocumentsScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [partner, setPartner] = useState<any>(null);
  const [extraDocs, setExtraDocs] = useState<any>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Get main profile data for license/bank/status
      const profileRes = await ProfileRepo.getProfile();
      if (profileRes.success && profileRes.data) {
        setPartner(profileRes.data);
      }

      // Get additional specific document data from the dedicated endpoint
      const docsRes = await CaptainRepo.getDocuments();
      if (docsRes.success && Array.isArray(docsRes.data)) {
        setExtraDocs(docsRes.data);
      }
    } catch (e) {
      console.warn('Error fetching document data', e);
    } finally {
      setLoading(false);
    }
  };

  const StatusBadge = ({ label, active }: { label: string; active: boolean }) => (
    <View style={[styles.badge, active ? styles.badgeActive : styles.badgeInactive]}>
      <Text style={[styles.badgeText, active ? styles.badgeTextActive : styles.badgeTextInactive]}>
        {label}
      </Text>
    </View>
  );

  const DocInfoRow = ({ icon, label, value }: { icon: string; label: string; value: string | null | undefined }) => (
    <View style={styles.infoRow}>
      <Text style={styles.infoIcon}>{icon}</Text>
      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value || 'Not provided'}</Text>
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

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>KYC & Documents</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Verification Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryIconContainer}>
            <Text style={styles.summaryIcon}>🛡️</Text>
          </View>
          <Text style={styles.summaryTitle}>Verification Status</Text>
          <StatusBadge 
            label={partner?.verificationStatus || 'UNVERIFIED'} 
            active={partner?.verificationStatus === 'VERIFIED'} 
          />
          <Text style={styles.summarySubtext}>
            {partner?.verificationStatus === 'VERIFIED' 
              ? 'Your documents have been verified and your account is fully active.' 
              : 'Our team is reviewing your documents. This usually takes 24-48 hours.'}
          </Text>
        </View>

        {/* Driving License Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🪪 Driving License</Text>
          <View style={styles.card}>
            <DocInfoRow icon="🔢" label="License Number" value={partner?.licenseNumber} />
            <DocInfoRow icon="📅" label="Expiry Date" value={partner?.licenseExpiryDate} />
          </View>
          {partner?.licenseImage && (
            <View style={styles.imageContainer}>
              <Text style={styles.imageLabel}>License Photo</Text>
              <Image source={{ uri: partner.licenseImage }} style={styles.docImage} resizeMode="contain" />
            </View>
          )}
        </View>

        {/* Identity & Address (Extra Docs) */}
        {extraDocs && Array.isArray(extraDocs) && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📄 Document Verification Status</Text>
            <View style={styles.card}>
              {extraDocs.map((doc: any, idx: number) => (
                <View key={doc.id || idx} style={styles.infoRow}>
                  <Text style={styles.infoIcon}>{doc.status === 'APPROVED' ? '✅' : doc.status === 'REJECTED' ? '❌' : '⏳'}</Text>
                  <View style={styles.infoContent}>
                    <Text style={styles.infoLabel}>{doc.name}</Text>
                    <Text style={[styles.infoValue, { color: doc.status === 'APPROVED' ? '#16a34a' : doc.status === 'REJECTED' ? '#dc2626' : Colors.grey[700] }]}>
                      {doc.status}
                    </Text>
                    {doc.expiryDate && <Text style={styles.expiryText}>Expires: {doc.expiryDate}</Text>}
                  </View>
                </View>
              ))}
              <DocInfoRow icon="📍" label="Address" value={partner?.permanentAddress} />
            </View>
          </View>
        )}

        {/* Bank Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏦 Settlement Account</Text>
          <View style={styles.card}>
            <DocInfoRow icon="👤" label="Holder Name" value={partner?.accountHolderName} />
            <DocInfoRow icon="🏦" label="Bank Name" value={partner?.bankName} />
            <DocInfoRow icon="🔢" label="Account Number" value={partner?.accountNumber} />
            <DocInfoRow icon="🔡" label="IFSC Code" value={partner?.ifscCode} />
          </View>
        </View>

        {/* Footer Actions */}
        <View style={styles.footer}>
          <Text style={styles.footerNote}>
            Need to update your documents? Contact our partner support team.
          </Text>
          <TouchableOpacity 
            style={styles.supportButton}
            onPress={() => Alert.alert('Support', 'Please contact support at partners@vogyrider.com')}
          >
            <Text style={styles.supportButtonText}>Contact Support</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14, backgroundColor: Colors.white,
    borderBottomWidth: 1, borderBottomColor: '#eee',
  },
  backButton: { padding: 8, marginLeft: -8 },
  backButtonText: { fontSize: 24, color: Colors.black, fontWeight: '500' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: Colors.black },

  summaryCard: {
    backgroundColor: Colors.white, margin: 16, borderRadius: 20, padding: 24,
    alignItems: 'center', elevation: 2, shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8,
  },
  summaryIconContainer: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: 'rgba(244,67,54,0.08)', justifyContent: 'center', alignItems: 'center',
    marginBottom: 12,
  },
  summaryIcon: { fontSize: 30 },
  summaryTitle: { fontSize: 18, fontWeight: '700', color: Colors.black, marginBottom: 8 },
  summarySubtext: { 
    fontSize: 13, color: Colors.grey[500], textAlign: 'center', 
    marginTop: 12, lineHeight: 18, paddingHorizontal: 10 
  },

  section: { marginHorizontal: 16, marginTop: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.black, marginBottom: 12 },
  
  card: {
    backgroundColor: Colors.white, borderRadius: 16, overflow: 'hidden',
    borderWidth: 1, borderColor: '#f0f0f0',
  },
  infoRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 14,
    paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#f8f8f8',
  },
  infoIcon: { fontSize: 20, marginRight: 14, width: 24, textAlign: 'center' },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 12, color: Colors.grey[400], fontWeight: '600', marginBottom: 2 },
  infoValue: { fontSize: 15, color: Colors.black, fontWeight: '500' },

  imageContainer: { marginTop: 12, backgroundColor: Colors.white, borderRadius: 16, padding: 12, borderWidth: 1, borderColor: '#f0f0f0' },
  imageLabel: { fontSize: 13, fontWeight: '700', color: Colors.grey[600], marginBottom: 10 },
  docImage: { width: '100%', height: 200, borderRadius: 12 },
  expiryText: { fontSize: 11, color: Colors.grey[400], marginTop: 2 },

  badge: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20 },
  badgeActive: { backgroundColor: 'rgba(34,197,94,0.12)' },
  badgeInactive: { backgroundColor: 'rgba(239,68,68,0.1)' },
  badgeText: { fontSize: 12, fontWeight: '700' },
  badgeTextActive: { color: '#16a34a' },
  badgeTextInactive: { color: '#dc2626' },

  footer: { padding: 32, alignItems: 'center' },
  footerNote: { fontSize: 13, color: Colors.grey[500], textAlign: 'center', marginBottom: 20 },
  supportButton: {
    backgroundColor: Colors.white, paddingHorizontal: 24, paddingVertical: 12,
    borderRadius: 12, borderWidth: 1, borderColor: Colors.primary,
  },
  supportButtonText: { color: Colors.primary, fontSize: 14, fontWeight: '700' },
});
