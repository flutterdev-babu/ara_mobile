/**
 * Login Screen
 * Converted from Flutter: lib/src/login/login_screen.dart
 * - Role toggle (Customer / Captain) with animated slider
 * - Phone input with +91 prefix
 * - Captain password login option
 * - Gradient background blobs
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Animated,
  Alert,
  ActivityIndicator,
  Image,
  useWindowDimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { Colors } from '../../constants/colors';
import GradientBackground from '../../components/GradientBackground';

export default function LoginScreen() {
  const router = useRouter();
  const auth = useAuth();
  const { width } = useWindowDimensions();

  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [usePasswordLogin, setUsePasswordLogin] = useState(false);
  const [obscurePassword, setObscurePassword] = useState(true);

  // Role slider animation
  const slideAnim = useRef(new Animated.Value(0)).current;
  // Logo scale animation
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 6,
      tension: 80,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: auth.isCaptain ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [auth.isCaptain]);

  const handleSendOtp = async () => {
    if (!phone || phone.length !== 10) {
      Alert.alert('Invalid Number', 'Enter a valid 10-digit mobile number');
      return;
    }

    const formattedPhone = `+91${phone}`;
    auth.clearError();
    const success = await auth.sendOtp(formattedPhone);

    if (success) {
      router.push({ pathname: '/auth/otp', params: { phone: formattedPhone } });
    } else if (auth.isPhoneNotRegistered) {
      Alert.alert(
        'Not Registered',
        auth.isCustomer
          ? 'This number is not registered. Please register first.'
          : 'This number is not registered as a partner. Please contact your administrator.'
      );
    } else {
      Alert.alert('Error', auth.error || 'Failed to send OTP. Please try again.');
    }
  };

  const handlePasswordLogin = async () => {
    const identifier = auth.isCustomer ? email : `+91${phone}`;
    
    if (auth.isCustomer && (!email || !email.includes('@'))) {
      Alert.alert('Invalid Email', 'Please enter a valid email address');
      return;
    }
    if (auth.isCaptain && (!phone || phone.length !== 10)) {
      Alert.alert('Invalid Number', 'Enter a valid 10-digit mobile number');
      return;
    }
    if (!password || password.length < 6) {
      Alert.alert('Invalid Password', 'Password must be at least 6 characters');
      return;
    }

    const success = await auth.loginWithPassword(identifier, password);

    if (success) {
      router.replace(auth.isCaptain ? '/(captain)' : '/(customer)');
    } else {
      Alert.alert('Login Failed', auth.error || 'Login failed. Please try again.');
    }
  };

  const sliderWidth = (width - 48 - 8) / 2;
  const sliderTranslateX = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, sliderWidth],
  });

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
          {/* Logo */}
          <Animated.View style={[styles.logoContainer, { transform: [{ scale: scaleAnim }], opacity: scaleAnim }]}>
            <View style={styles.logoImageWrapper}>
              <Image
                source={
                  auth.isCaptain
                    ? require('../../assets/images/ara_captain_logo.jpg')
                    : require('../../assets/images/ara_logo.jpg')
                }
                style={styles.logoImage}
              />
            </View>
            <Text style={styles.logoText}>ARA</Text>
          </Animated.View>

          {/* Role Toggle */}
          <View style={styles.roleContainer}>
            <Animated.View
              style={[
                styles.roleSlider,
                { width: sliderWidth, transform: [{ translateX: sliderTranslateX }] },
              ]}
            />
            <TouchableOpacity
              style={styles.roleButton}
              onPress={() => {
                auth.setRole('USER');
              }}
              activeOpacity={0.7}
            >
              <Text style={[styles.roleText, auth.isCustomer && styles.roleTextActive]}>
                👤 Customer
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.roleButton}
              onPress={() => auth.setRole('PARTNER')}
              activeOpacity={0.7}
            >
              <Text style={[styles.roleText, auth.isCaptain && styles.roleTextActive]}>
                🚕 Captain
              </Text>
            </TouchableOpacity>
          </View>

          {/* Login Method Toggle */}
          <View style={styles.methodRow}>
            <TouchableOpacity
              style={[styles.methodTab, !usePasswordLogin && styles.methodTabActive]}
              onPress={() => setUsePasswordLogin(false)}
            >
              <Text
                style={[styles.methodTabText, !usePasswordLogin && styles.methodTabTextActive]}
              >
                OTP Login
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.methodTab, usePasswordLogin && styles.methodTabActive]}
              onPress={() => setUsePasswordLogin(true)}
            >
              <Text
                style={[styles.methodTabText, usePasswordLogin && styles.methodTabTextActive]}
              >
                Password
              </Text>
            </TouchableOpacity>
          </View>

          {/* Main Input (Phone or Email) */}
          {auth.isCustomer && usePasswordLogin ? (
            <View style={styles.inputContainer}>
              <TextInput
                style={[styles.phoneInput, { paddingLeft: 16 }]}
                placeholder="Email Address"
                placeholderTextColor={Colors.grey[500]}
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>
          ) : (
            <View style={styles.inputContainer}>
              <View style={styles.phonePrefix}>
                <Text style={styles.phonePrefixText}>+91</Text>
                <View style={styles.phoneDivider} />
              </View>
              <TextInput
                style={styles.phoneInput}
                placeholder="Mobile Number"
                placeholderTextColor={Colors.grey[500]}
                keyboardType="number-pad"
                maxLength={10}
                value={phone}
                onChangeText={setPhone}
              />
            </View>
          )}

          {/* Password Input */}
          {usePasswordLogin && (
            <View style={[styles.inputContainer, { marginTop: 16 }]}>
              <TextInput
                style={[styles.phoneInput, { paddingLeft: 16 }]}
                placeholder="Password"
                placeholderTextColor={Colors.grey[500]}
                secureTextEntry={obscurePassword}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setObscurePassword(!obscurePassword)}
              >
                <Text style={styles.eyeIcon}>{obscurePassword ? '👁️‍🗨️' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Continue/Login Button */}
          <TouchableOpacity
            style={[styles.continueButton, auth.isLoading && styles.continueButtonDisabled]}
            onPress={auth.isLoading ? undefined : (usePasswordLogin ? handlePasswordLogin : handleSendOtp)}
            activeOpacity={0.8}
          >
            {auth.isLoading ? (
              <ActivityIndicator color={Colors.white} size="small" />
            ) : (
              <Text style={styles.continueButtonText}>
                {auth.isCaptain && usePasswordLogin ? 'SIGN IN' : 'CONTINUE'}
              </Text>
            )}
          </TouchableOpacity>

          {/* Register Link */}
          <View style={styles.registerRow}>
            <Text style={styles.registerHint}>New to ARA? </Text>
            <TouchableOpacity onPress={() => router.push('/auth/register')}>
              <Text style={styles.registerLink}>Register Now</Text>
            </TouchableOpacity>
          </View>

          {/* Terms text */}
          <Text style={styles.terms}>
            By continuing, you agree to our Terms of Service{'\n'}and Privacy Policy
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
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
    paddingTop: 60,
    paddingBottom: 40,
  },
  // Logo
  logoContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoImageWrapper: {
    width: 120,
    height: 120,
    borderRadius: 60,
    overflow: 'hidden',
  },
  logoImage: {
    width: 120,
    height: 120,
    resizeMode: 'cover',
  },
  logoText: {
    color: Colors.primary,
    fontSize: 42,
    fontWeight: '900',
    letterSpacing: 8,
    marginTop: 16,
  },
  // Role toggle
  roleContainer: {
    height: 56,
    backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4,
    borderRadius: 16,
    flexDirection: 'row',
    padding: 4,
    marginBottom: 32,
    position: 'relative',
  },
  roleSlider: {
    position: 'absolute',
    top: 4,
    left: 4,
    bottom: 4,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    elevation: 4,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  roleButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  roleText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.grey[600],
  },
  roleTextActive: {
    color: Colors.black,
  },
  // Method tabs
  methodRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
    gap: 12,
  },
  methodTab: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  methodTabActive: {
    backgroundColor: 'rgba(244, 67, 54, 0.1)',
    borderColor: Colors.primary,
  },
  methodTabText: {
    fontSize: 13,
    color: Colors.grey[600],
  },
  methodTabTextActive: {
    color: Colors.primary,
    fontWeight: '700',
  },
  // Inputs
  inputContainer: {
    backgroundColor: Colors.white, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.grey[200],
    flexDirection: 'row',
    alignItems: 'center',
    height: 58,
  },
  phonePrefix: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  phonePrefixText: {
    color: Colors.grey[600],
    fontSize: 18,
  },
  phoneDivider: {
    width: 1,
    height: 24,
    backgroundColor: Colors.grey[700],
    marginLeft: 8,
  },
  phoneInput: {
    flex: 1,
    color: Colors.black,
    fontSize: 18,
    paddingHorizontal: 8,
    height: '100%',
  },
  eyeButton: {
    paddingHorizontal: 16,
  },
  eyeIcon: {
    fontSize: 20,
  },
  // Continue button
  continueButton: {
    height: 58,
    backgroundColor: Colors.primary,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 32,
    elevation: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  continueButtonDisabled: {
    opacity: 0.7,
  },
  continueButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  // Register
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 40,
  },
  registerHint: {
    color: Colors.grey[600],
    fontSize: 15,
  },
  registerLink: {
    color: Colors.primary,
    fontSize: 15,
    fontWeight: '700',
  },
  // Terms
  terms: {
    color: Colors.grey[600],
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 32,
  },
});
