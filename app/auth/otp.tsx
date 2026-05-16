/**
 * OTP Verification Screen
 * Converted from Flutter: lib/src/login/otp_screen.dart
 * - 6-digit OTP input with auto-advance
 * - Countdown timer with resend
 * - Auto-verify on complete
 * - Success dialog → navigate to Home/CaptainHome
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { Colors } from '../../constants/colors';
import GradientBackground from '../../components/GradientBackground';

const OTP_LENGTH = 6;

export default function OtpScreen() {
  const router = useRouter();
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const auth = useAuth();

  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [timerSeconds, setTimerSeconds] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  // Pulse animation for verify button
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  // Countdown timer
  useEffect(() => {
    if (timerSeconds <= 0) {
      setCanResend(true);
      return;
    }
    const interval = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerSeconds]);

  const getOtpString = useCallback(() => otp.join(''), [otp]);

  const handleOtpChange = (value: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-verify when all digits entered
    const fullOtp = newOtp.join('');
    if (fullOtp.length === OTP_LENGTH) {
      handleVerify(fullOtp);
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (otpCode?: string) => {
    const code = otpCode ?? getOtpString();
    if (code.length !== OTP_LENGTH) {
      Alert.alert('Incomplete OTP', 'Please enter complete OTP');
      return;
    }

    const success = await auth.verifyOtp(phone ?? '', code);

    if (success) {
      Alert.alert('✅ Verification Successful', '', [
        {
          text: 'OK',
          onPress: () => {
            if (auth.isCaptain) {
              router.replace('/(captain)');
            } else {
              router.replace('/(customer)');
            }
          },
        },
      ]);
    } else {
      Alert.alert('Error', auth.error || 'Invalid OTP. Please try again.');
    }
  };

  const handleResend = async () => {
    if (!canResend) return;

    const success = await auth.sendOtp(phone ?? '');
    if (success) {
      Alert.alert('Success', 'OTP sent successfully');
      setTimerSeconds(30);
      setCanResend(false);
    } else {
      Alert.alert('Error', auth.error || 'Failed to resend OTP');
    }
  };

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

          {/* Title */}
          <Text style={styles.title}>Verification Code</Text>
          <Text style={styles.subtitle}>We have sent the OTP to</Text>
          <Text style={styles.phoneText}>{phone}</Text>

          {/* Role indicator */}
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>
              {auth.isCustomer ? 'CUSTOMER ACCOUNT' : 'CAPTAIN ACCOUNT'}
            </Text>
          </View>

          {/* OTP Boxes */}
          <View style={styles.otpRow}>
            {otp.map((digit, index) => (
              <View key={index} style={styles.otpBoxWrapper}>
                <TextInput
                  ref={(ref) => {
                    inputRefs.current[index] = ref;
                  }}
                  style={[
                    styles.otpBox,
                    digit ? styles.otpBoxFilled : null,
                  ]}
                  value={digit}
                  onChangeText={(value) => handleOtpChange(value.replace(/[^0-9]/g, ''), index)}
                  onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
                  keyboardType="number-pad"
                  maxLength={1}
                  textAlign="center"
                  selectTextOnFocus
                />
              </View>
            ))}
          </View>

          {/* Resend */}
          <TouchableOpacity onPress={handleResend} disabled={!canResend}>
            <Text style={styles.resendText}>
              Didn't receive the code?{' '}
              <Text
                style={[
                  styles.resendLink,
                  canResend ? styles.resendLinkActive : styles.resendLinkDisabled,
                ]}
              >
                Resend Now
              </Text>
            </Text>
          </TouchableOpacity>

          {!canResend && (
            <Text style={styles.timerText}>
              Resend in {String(timerSeconds).padStart(2, '0')}s
            </Text>
          )}

          {/* Verify Button */}
          <Animated.View style={{ transform: [{ scale: pulseAnim }], marginTop: 60 }}>
            <TouchableOpacity
              style={[styles.verifyButton, auth.isLoading && styles.verifyButtonDisabled]}
              onPress={auth.isLoading ? undefined : () => handleVerify()}
              activeOpacity={0.8}
            >
              {auth.isLoading ? (
                <ActivityIndicator color={Colors.white} size="small" />
              ) : (
                <Text style={styles.verifyButtonText}>VERIFY & PROCEED</Text>
              )}
            </TouchableOpacity>
          </Animated.View>

          {/* Error display */}
          {auth.error ? (
            <Text style={styles.errorText}>{auth.error}</Text>
          ) : null}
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
    paddingBottom: 40,
  },
  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 60,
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
  // Title
  title: {
    color: Colors.black,
    fontSize: 32,
    fontWeight: '900',
    textAlign: 'center',
  },
  subtitle: {
    color: Colors.grey[600],
    fontSize: 16,
    textAlign: 'center',
    marginTop: 12,
  },
  phoneText: {
    color: Colors.black,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 8,
  },
  // Role badge
  roleBadge: {
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(33, 150, 243, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(33, 150, 243, 0.3)',
    marginTop: 16,
    marginBottom: 48,
  },
  roleBadgeText: {
    color: Colors.blue,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  // OTP boxes
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 40,
  },
  otpBoxWrapper: {
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  otpBox: {
    width: 45,
    height: 60,
    borderRadius: 16,
    backgroundColor: 'rgba(33, 33, 33, 0.8)',
    borderWidth: 1,
    borderColor: Colors.grey[200],
    color: Colors.black,
    fontSize: 24,
    fontWeight: '700',
  },
  otpBoxFilled: {
    borderColor: Colors.primary,
    borderWidth: 2,
  },
  // Resend
  resendText: {
    color: Colors.grey[600],
    fontSize: 14,
    textAlign: 'center',
  },
  resendLink: {
    fontWeight: '700',
  },
  resendLinkActive: {
    color: Colors.primary,
    textDecorationLine: 'underline',
  },
  resendLinkDisabled: {
    color: Colors.grey[600],
  },
  timerText: {
    color: Colors.grey[700],
    fontSize: 14,
    textAlign: 'center',
    marginTop: 12,
  },
  // Verify button
  verifyButton: {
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
  verifyButtonDisabled: {
    opacity: 0.7,
  },
  verifyButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  // Error
  errorText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 24,
  },
});
