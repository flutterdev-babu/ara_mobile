/**
 * Registration Screen
 * Converted from Flutter: lib/src/login/register_screen.dart
 * - Customer registration: name, phone, email
 * - Captain registration: name, phone, license details, password
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { Colors } from '../../constants/colors';
import * as LookupRepo from '../../repositories/lookup.repository';
import GradientBackground from '../../components/GradientBackground';

export default function RegisterScreen() {
  const router = useRouter();
  const auth = useAuth();

  // Common fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  // Captain-specific fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [obscurePassword, setObscurePassword] = useState(true);

  // Lookup data
  const [cities, setCities] = useState<any[]>([]);
  const [selectedCity, setSelectedCity] = useState<any>(null);
  const [showCityModal, setShowCityModal] = useState(false);

  React.useEffect(() => {
    fetchCities();
  }, []);

  const fetchCities = async () => {
    const res = await LookupRepo.getCityCodes();
    if (res.success && res.data) {
      setCities(res.data);
      // Default to first city if none selected
      if (res.data.length > 0) setSelectedCity(res.data[0]);
    }
  };

  const handleRegisterCustomer = async () => {
    if (!name.trim()) {
      Alert.alert('Validation', 'Please enter your name');
      return;
    }
    if (!phone.trim() || phone.trim().length !== 10) {
      Alert.alert('Validation', 'Please enter a valid 10-digit mobile number');
      return;
    }

    const formattedPhone = `+91${phone.trim()}`;
    const success = await auth.registerUser({
      name: name.trim(),
      phone: formattedPhone,
      email: email.trim() || undefined,
      password: password || undefined,
    });

    if (success) {
      Alert.alert('Success', 'Registration successful! Please login.', [
        { text: 'OK', onPress: () => router.replace('/auth/login') },
      ]);
    } else {
      Alert.alert('Registration Failed', auth.error || 'Something went wrong');
    }
  };

  const handleRegisterCaptain = async () => {
    if (!name.trim()) {
      Alert.alert('Validation', 'Please enter your full name');
      return;
    }
    if (!phone.trim() || phone.trim().length !== 10) {
      Alert.alert('Validation', 'Please enter a valid 10-digit mobile number');
      return;
    }
    if (!password || password.length < 6) {
      Alert.alert('Validation', 'Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Validation', 'Passwords do not match');
      return;
    }
    if (!licenseNumber.trim()) {
      Alert.alert('Validation', 'Please enter your license number');
      return;
    }
    if (!companyName.trim()) {
      Alert.alert('Validation', 'Please enter your company name');
      return;
    }
    const formattedPhone = `+91${phone.trim()}`;
    const success = await auth.registerPartner({
      name: name.trim(),
      phone: formattedPhone,
      password,
      companyName: companyName.trim(),
      cityCodeId: selectedCity?.id || '65f8a1e2b3c4d5e6f7a8b9c0',
      email: email.trim() || undefined,
    });

    if (success) {
      Alert.alert('Success', 'Registration successful! Please login.', [
        { text: 'OK', onPress: () => router.replace('/auth/login') },
      ]);
    } else {
      Alert.alert('Registration Failed', auth.error || 'Something went wrong');
    }
  };

  const renderInput = (
    label: string,
    value: string,
    onChangeText: (text: string) => void,
    options?: {
      placeholder?: string;
      keyboardType?: 'default' | 'number-pad' | 'email-address';
      maxLength?: number;
      secureTextEntry?: boolean;
      autoCapitalize?: 'none' | 'sentences' | 'words';
    }
  ) => (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={options?.placeholder ?? label}
          placeholderTextColor={Colors.grey[500]}
          keyboardType={options?.keyboardType ?? 'default'}
          maxLength={options?.maxLength}
          secureTextEntry={options?.secureTextEntry}
          autoCapitalize={options?.autoCapitalize ?? 'sentences'}
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <GradientBackground />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>ARA</Text>
            <View style={{ width: 48 }} />
          </View>

          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>
            {auth.isCustomer ? 'Register as a Customer' : 'Register as a Captain'}
          </Text>

          {/* Role Toggle */}
          <View style={styles.roleRow}>
            <TouchableOpacity
              style={[styles.roleChip, auth.isCustomer && styles.roleChipActive]}
              onPress={() => auth.setRole('USER')}
            >
              <Text style={[styles.roleChipText, auth.isCustomer && styles.roleChipTextActive]}>
                👤 Customer
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.roleChip, auth.isCaptain && styles.roleChipActive]}
              onPress={() => auth.setRole('PARTNER')}
            >
              <Text style={[styles.roleChipText, auth.isCaptain && styles.roleChipTextActive]}>
                🚕 Captain
              </Text>
            </TouchableOpacity>
          </View>

          {/* Customer Form */}
          {auth.isCustomer && (
            <>
              {renderInput('Full Name', name, setName, { autoCapitalize: 'words' })}
              {renderInput('Mobile Number', phone, setPhone, {
                keyboardType: 'number-pad',
                maxLength: 10,
                placeholder: '10-digit number',
              })}
              {renderInput('Email (Optional)', email, setEmail, {
                keyboardType: 'email-address',
                autoCapitalize: 'none',
              })}
              {renderInput('Password (Optional)', password, setPassword, {
                secureTextEntry: obscurePassword,
                autoCapitalize: 'none',
                placeholder: 'To enable email login',
              })}
              {password ? renderInput('Confirm Password', confirmPassword, setConfirmPassword, {
                secureTextEntry: obscurePassword,
                autoCapitalize: 'none',
              }) : null}
            </>
          )}

          {/* Captain Form */}
          {auth.isCaptain && (
            <>
              {renderInput('Full Name', name, setName, { autoCapitalize: 'words' })}
              {renderInput('Mobile Number', phone, setPhone, {
                keyboardType: 'number-pad',
                maxLength: 10,
                placeholder: '10-digit number',
              })}
              {renderInput('Email (Optional)', email, setEmail, {
                keyboardType: 'email-address',
                autoCapitalize: 'none',
              })}
              {renderInput('Company Name', companyName, setCompanyName, {
                autoCapitalize: 'words',
              })}
              {renderInput('Password', password, setPassword, {
                secureTextEntry: obscurePassword,
                autoCapitalize: 'none',
              })}
              {renderInput('Confirm Password', confirmPassword, setConfirmPassword, {
                secureTextEntry: obscurePassword,
                autoCapitalize: 'none',
              })}

              <TouchableOpacity 
                style={styles.fieldContainer} 
                onPress={() => setShowCityModal(true)}
              >
                <Text style={styles.fieldLabel}>Operating City</Text>
                <View style={styles.inputContainer}>
                  <Text style={[styles.inputText, !selectedCity && styles.placeholderText]}>
                    {selectedCity ? selectedCity.cityName : 'Select City'}
                  </Text>
                  <Text style={styles.dropdownIcon}>▼</Text>
                </View>
              </TouchableOpacity>
            </>
          )}

          {/* Register Button */}
          <TouchableOpacity
            style={[styles.registerButton, auth.isLoading && styles.registerButtonDisabled]}
            onPress={
              auth.isLoading
                ? undefined
                : auth.isCustomer
                  ? handleRegisterCustomer
                  : handleRegisterCaptain
            }
            activeOpacity={0.8}
          >
            {auth.isLoading ? (
              <ActivityIndicator color={Colors.white} size="small" />
            ) : (
              <Text style={styles.registerButtonText}>REGISTER</Text>
            )}
          </TouchableOpacity>

          {/* Login link */}
          <View style={styles.loginRow}>
            <Text style={styles.loginHint}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.replace('/auth/login')}>
              <Text style={styles.loginLink}>Login</Text>
            </TouchableOpacity>
          </View>

          {/* Error */}
          {auth.error ? <Text style={styles.errorText}>{auth.error}</Text> : null}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* City Modal */}
      <Modal visible={showCityModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select City</Text>
            <ScrollView style={{ width: '100%', maxHeight: 300 }}>
              {cities.map((city) => (
                <TouchableOpacity
                  key={city.id}
                  style={styles.modalItem}
                  onPress={() => {
                    setSelectedCity(city);
                    setShowCityModal(false);
                  }}
                >
                  <Text style={[styles.modalItemText, selectedCity?.id === city.id && styles.modalItemTextActive]}>
                    {city.cityName}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.modalClose} onPress={() => setShowCityModal(false)}>
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 32,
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
    textAlign: 'center',
    color: Colors.primary,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 4,
  },
  title: {
    color: Colors.black,
    fontSize: 28,
    fontWeight: '900',
    textAlign: 'center',
  },
  subtitle: {
    color: Colors.grey[600],
    fontSize: 15,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  // Role chips
  roleRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 32,
  },
  roleChip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: Colors.grey[300],
    backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4,
  },
  roleChipActive: {
    borderColor: Colors.primary,
    backgroundColor: 'rgba(244, 67, 54, 0.1)',
  },
  roleChipText: {
    color: Colors.grey[600],
    fontSize: 14,
    fontWeight: '600',
  },
  roleChipTextActive: {
    color: Colors.primary,
    fontWeight: '700',
  },
  // Fields
  fieldContainer: {
    marginBottom: 16,
  },
  fieldLabel: {
    color: Colors.grey[600],
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    marginLeft: 4,
  },
  inputContainer: {
    backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.grey[200],
    height: 52,
    justifyContent: 'center',
  },
  input: {
    color: Colors.black,
    fontSize: 16,
    paddingHorizontal: 16,
    height: '100%',
  },
  nameRow: {
    flexDirection: 'row',
  },
  // Register button
  registerButton: {
    height: 58,
    backgroundColor: Colors.primary,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    elevation: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  registerButtonDisabled: {
    opacity: 0.7,
  },
  registerButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  // Login link
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 32,
  },
  loginHint: {
    color: Colors.grey[600],
    fontSize: 15,
  },
  loginLink: {
    color: Colors.primary,
    fontSize: 15,
    fontWeight: '700',
  },
  // Error
  errorText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 16,
  },
  inputText: {
    fontSize: 16,
    color: Colors.black,
    paddingHorizontal: 16,
  },
  placeholderText: {
    color: Colors.grey[500],
  },
  dropdownIcon: {
    position: 'absolute',
    right: 16,
    color: Colors.grey[400],
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.black,
    marginBottom: 20,
  },
  modalItem: {
    width: '100%',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.grey[100],
  },
  modalItemText: {
    fontSize: 16,
    color: Colors.grey[800],
    textAlign: 'center',
  },
  modalItemTextActive: {
    color: Colors.primary,
    fontWeight: '700',
  },
  modalClose: {
    marginTop: 20,
    paddingVertical: 12,
    width: '100%',
    alignItems: 'center',
    backgroundColor: Colors.grey[100],
    borderRadius: 12,
  },
  modalCloseText: {
    color: Colors.grey[800],
    fontWeight: '700',
  },
});
