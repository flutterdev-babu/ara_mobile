/**
 * AsyncStorage wrapper for user preferences
 * Converted from Flutter: lib/apihelper/user_sharedpreferance.dart
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// Storage keys
const KEYS = {
  USER_DATA: 'user_data',
  AUTH_TOKEN: 'auth_token',
  USER_ROLE: 'user_role',
  USERNAME: 'username',
  HAS_COMPLETED_FIRST_RIDE: 'has_completed_first_ride',
  DARK_MODE: 'darkMode',
  ACCESSIBILITY_MODE: 'accessibilityMode',
} as const;

// ============ AUTH TOKEN METHODS ============

export async function saveAuthToken(token: string): Promise<void> {
  await AsyncStorage.setItem(KEYS.AUTH_TOKEN, token);
}

export async function getAuthToken(): Promise<string | null> {
  return AsyncStorage.getItem(KEYS.AUTH_TOKEN);
}

export async function isLoggedIn(): Promise<boolean> {
  const token = await getAuthToken();
  return token != null && token.length > 0;
}

// ============ USER ROLE METHODS ============

export async function saveUserRole(role: string): Promise<void> {
  await AsyncStorage.setItem(KEYS.USER_ROLE, role);
}

export async function getUserRole(): Promise<string | null> {
  return AsyncStorage.getItem(KEYS.USER_ROLE);
}

export async function isRider(): Promise<boolean> {
  const role = await getUserRole();
  return role === 'RIDER' || role === 'PARTNER';
}

export async function isPartner(): Promise<boolean> {
  const role = await getUserRole();
  return role === 'PARTNER';
}

export async function isCustomer(): Promise<boolean> {
  const role = await getUserRole();
  return role === 'USER';
}

// ============ USER DATA METHODS ============

export async function saveUserData(userData: Record<string, any>): Promise<void> {
  await AsyncStorage.setItem(KEYS.USER_DATA, JSON.stringify(userData));
}

export async function getUserDetails(): Promise<Record<string, any> | null> {
  try {
    const userJson = await AsyncStorage.getItem(KEYS.USER_DATA);
    if (userJson) {
      return JSON.parse(userJson);
    }
  } catch (e) {
    console.error('Error parsing user_data:', e);
  }
  return null;
}

export async function getUserAccessToken(): Promise<string | null> {
  const userDetails = await getUserDetails();
  if (userDetails?.token) {
    return userDetails.token;
  }
  return getAuthToken();
}

export async function getUserProfileImage(): Promise<string> {
  const userDetails = await getUserDetails();
  return userDetails?.user?.profileImage ?? '';
}

export async function getUserProfileName(): Promise<string> {
  const userDetails = await getUserDetails();
  return userDetails?.user?.username ?? userDetails?.user?.name ?? '';
}

export async function getUserProfileId(): Promise<string> {
  const userDetails = await getUserDetails();
  return userDetails?.user?._id ?? userDetails?.user?.id ?? '';
}

export async function getUserPhone(): Promise<string> {
  const userDetails = await getUserDetails();
  return userDetails?.user?.phone ?? '';
}

// ============ LOGOUT / CLEAR METHODS ============

export async function clearAll(): Promise<void> {
  await AsyncStorage.multiRemove([
    KEYS.USER_DATA,
    KEYS.AUTH_TOKEN,
    KEYS.USER_ROLE,
    KEYS.USERNAME,
  ]);
}

export async function clearAuthToken(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.AUTH_TOKEN);
}

// ============ UTILITY METHODS ============

export async function getPreference(key: string): Promise<string | null> {
  return AsyncStorage.getItem(key);
}

export async function setPreference(key: string, value: string): Promise<void> {
  await AsyncStorage.setItem(key, value);
}

// ============ PROMO METHODS ============

export async function hasCompletedFirstRide(): Promise<boolean> {
  const val = await AsyncStorage.getItem(KEYS.HAS_COMPLETED_FIRST_RIDE);
  return val === 'true';
}

export async function setFirstRideCompleted(): Promise<void> {
  await AsyncStorage.setItem(KEYS.HAS_COMPLETED_FIRST_RIDE, 'true');
}
