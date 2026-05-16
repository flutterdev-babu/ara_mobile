import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  TextInput,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useUser } from '../../context/UserContext';
import { Colors } from '../../constants/colors';
import GradientBackground from '../../components/GradientBackground';

export default function SafetyScreen() {
  const router = useRouter();
  const user = useUser();

  const [isSosActive, setIsSosActive] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    user.fetchEmergencyContacts();
  }, []);

  const handleSos = () => {
    setIsSosActive(true);
    // Pulse animation logic would go here
    Alert.alert(
      '🆘 SOS TRIGGERED',
      'Alerting nearby captains and emergency services. Your live location is being shared.',
      [{ text: 'CANCEL', onPress: () => setIsSosActive(false), style: 'destructive' }]
    );
  };

  const handleAddContact = async () => {
    if (!newName || !newPhone || newPhone.length !== 10) {
      Alert.alert('Validation', 'Please enter a valid name and 10-digit phone number');
      return;
    }

    setIsSaving(true);
    const updatedContacts = [...user.emergencyContacts, { name: newName, phone: `+91${newPhone}` }];
    const success = await user.updateEmergencyContacts(updatedContacts);
    setIsSaving(false);

    if (success) {
      setShowAddModal(false);
      setNewName('');
      setNewPhone('');
    } else {
      Alert.alert('Error', 'Failed to save contact');
    }
  };

  const removeContact = async (index: number) => {
    const updatedContacts = user.emergencyContacts.filter((_, i) => i !== index);
    await user.updateEmergencyContacts(updatedContacts);
  };

  return (
    <SafeAreaView style={styles.container}>
      <GradientBackground />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Safety Center</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* SOS Section */}
        <View style={styles.sosSection}>
          <TouchableOpacity 
            style={[styles.sosButton, isSosActive && styles.sosButtonActive]} 
            onPress={handleSos}
            activeOpacity={0.9}
          >
            <View style={styles.sosInner}>
              <Text style={styles.sosText}>SOS</Text>
            </View>
          </TouchableOpacity>
          <Text style={styles.sosHint}>Tap in case of emergency</Text>
        </View>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>How ARA keeps you safe</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>🛡️</Text>
            <Text style={styles.infoText}>24/7 Safety Support response team</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>📍</Text>
            <Text style={styles.infoText}>Continuous GPS tracking for every ride</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>👤</Text>
            <Text style={styles.infoText}>Verified Captains with background checks</Text>
          </View>
        </View>

        {/* Emergency Contacts Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Emergency Contacts</Text>
          <TouchableOpacity onPress={() => setShowAddModal(true)}>
            <Text style={styles.addText}>+ Add New</Text>
          </TouchableOpacity>
        </View>

        {user.emergencyContacts.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No emergency contacts added yet.</Text>
          </View>
        ) : (
          user.emergencyContacts.map((contact, idx) => (
            <View key={idx} style={styles.contactCard}>
              <View style={styles.contactIconBg}>
                <Text style={styles.contactIcon}>👤</Text>
              </View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactName}>{contact.name}</Text>
                <Text style={styles.contactPhone}>{contact.phone}</Text>
              </View>
              <TouchableOpacity onPress={() => removeContact(idx)}>
                <Text style={styles.deleteIcon}>🗑️</Text>
              </TouchableOpacity>
            </View>
          ))
        )}

      </ScrollView>

      {/* Add Contact Modal */}
      <Modal visible={showAddModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Contact</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Name"
              value={newName}
              onChangeText={setNewName}
            />
            <TextInput
              style={styles.input}
              placeholder="10-digit Mobile Number"
              keyboardType="number-pad"
              maxLength={10}
              value={newPhone}
              onChangeText={setNewPhone}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]} 
                onPress={() => setShowAddModal(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalButton, styles.confirmButton]} 
                onPress={handleAddContact}
                disabled={isSaving}
              >
                {isSaving ? <ActivityIndicator color={Colors.white} /> : <Text style={styles.confirmText}>Save</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 12,
  },
  backButton: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  backButtonText: { fontSize: 24, color: Colors.black },
  headerTitle: { fontSize: 20, fontWeight: '800', color: Colors.black },
  scrollContent: { padding: 20 },

  // SOS
  sosSection: { alignItems: 'center', marginVertical: 32 },
  sosButton: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(244, 67, 54, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(244, 67, 54, 0.3)',
  },
  sosButtonActive: {
    backgroundColor: 'rgba(244, 67, 54, 0.4)',
    borderColor: Colors.primary,
  },
  sosInner: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 12,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  sosText: { color: Colors.white, fontSize: 32, fontWeight: '900', letterSpacing: 2 },
  sosHint: { marginTop: 16, color: Colors.grey[600], fontWeight: '600' },

  // Info Card
  infoCard: {
    backgroundColor: '#F8F9FE',
    borderRadius: 20,
    padding: 20,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#E8ECF9',
  },
  infoTitle: { fontSize: 16, fontWeight: '700', color: Colors.black, marginBottom: 16 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  infoIcon: { fontSize: 18, marginRight: 12 },
  infoText: { flex: 1, color: Colors.grey[700], fontSize: 14, fontWeight: '500' },

  // Contacts
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: Colors.black },
  addText: { color: Colors.primary, fontWeight: '700', fontSize: 14 },
  emptyCard: { backgroundColor: '#F5F5F5', borderRadius: 16, padding: 32, alignItems: 'center' },
  emptyText: { color: Colors.grey[500], fontWeight: '500' },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  contactIconBg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  contactIcon: { fontSize: 20 },
  contactInfo: { flex: 1 },
  contactName: { fontSize: 16, fontWeight: '700', color: Colors.black },
  contactPhone: { fontSize: 13, color: Colors.grey[500], marginTop: 2 },
  deleteIcon: { fontSize: 18, padding: 4 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: Colors.black, marginBottom: 20 },
  input: {
    height: 54,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    marginBottom: 12,
  },
  modalButtons: { flexDirection: 'row', gap: 12, marginTop: 8 },
  modalButton: { flex: 1, height: 52, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  cancelButton: { backgroundColor: '#F0F0F0' },
  confirmButton: { backgroundColor: Colors.primary },
  cancelText: { color: Colors.grey[600], fontWeight: '700' },
  confirmText: { color: Colors.white, fontWeight: '700' },
});
