/**
 * User context — state management for customer
 * Converted from Flutter: lib/viewmodel/user_viewmodel.dart + ride_viewmodel.dart
 * Manages user profile, rides, active ride, socket listeners
 */

import React, { createContext, useContext, useReducer, useCallback, useEffect, ReactNode } from 'react';
import { UserModel } from '../types/user.types';
import { RideModel, VehicleTypeModel, RideStatus } from '../types/ride.types';
import * as UserRepo from '../repositories/user.repository';
import * as PaymentRepo from '../repositories/payment.repository';
import * as Storage from '../services/storage';
import SocketService from '../services/socket';
import CacheService from '../services/cache';
import { parseUserModel } from '../types/user.types';
import { parseRideModel } from '../types/ride.types';

// ============ STATE ============

interface UserState {
  isLoading: boolean;
  error: string | null;
  user: UserModel | null;
  activeRide: RideModel | null;
  rideHistory: RideModel[];
  vehicleTypes: VehicleTypeModel[];
  partnerLocation: { lat: number; lng: number } | null;
  savedPlaces: any[];
  emergencyContacts: any[];
  walletBalance: number;
  transactions: any[];
  ratings: any[];
}

const initialState: UserState = {
  isLoading: false,
  error: null,
  user: null,
  activeRide: null,
  rideHistory: [],
  vehicleTypes: [],
  partnerLocation: null,
  savedPlaces: [],
  emergencyContacts: [],
  walletBalance: 0,
  transactions: [],
  ratings: [],
};

// ============ ACTIONS ============

type UserAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_USER'; payload: UserModel | null }
  | { type: 'SET_ACTIVE_RIDE'; payload: RideModel | null }
  | { type: 'SET_RIDE_HISTORY'; payload: RideModel[] }
  | { type: 'SET_VEHICLE_TYPES'; payload: VehicleTypeModel[] }
  | { type: 'SET_PARTNER_LOCATION'; payload: { lat: number; lng: number } | null }
  | { type: 'SET_SAVED_PLACES'; payload: any[] }
  | { type: 'SET_EMERGENCY_CONTACTS'; payload: any[] }
  | { type: 'SET_WALLET_BALANCE'; payload: number }
  | { type: 'SET_TRANSACTIONS'; payload: any[] }
  | { type: 'SET_RATINGS'; payload: any[] }
  | { type: 'CLEAR' };

function userReducer(state: UserState, action: UserAction): UserState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    case 'SET_USER':
      return { ...state, user: action.payload, isLoading: false };
    case 'SET_ACTIVE_RIDE':
      return { ...state, activeRide: action.payload, isLoading: false };
    case 'SET_RIDE_HISTORY':
      return { ...state, rideHistory: action.payload, isLoading: false };
    case 'SET_VEHICLE_TYPES':
      return { ...state, vehicleTypes: action.payload, isLoading: false };
    case 'SET_PARTNER_LOCATION':
      return { ...state, partnerLocation: action.payload };
    case 'SET_SAVED_PLACES':
      return { ...state, savedPlaces: action.payload, isLoading: false };
    case 'SET_EMERGENCY_CONTACTS':
      return { ...state, emergencyContacts: action.payload, isLoading: false };
    case 'SET_WALLET_BALANCE':
      return { ...state, walletBalance: action.payload, isLoading: false };
    case 'SET_TRANSACTIONS':
      return { ...state, transactions: action.payload, isLoading: false };
    case 'SET_RATINGS':
      return { ...state, ratings: action.payload, isLoading: false };
    case 'CLEAR':
      return { ...initialState };
    default:
      return state;
  }
}

// ============ CONTEXT ============

interface UserContextType extends UserState {
  displayName: string;
  phone: string;
  hasActiveRide: boolean;
  fetchProfile: (forceRefresh?: boolean) => Promise<void>;
  fetchVehicleTypes: (forceRefresh?: boolean) => Promise<void>;
  fetchActiveRide: () => Promise<void>;
  fetchRideHistory: () => Promise<void>;
  bookRide: (body: Record<string, any>) => Promise<boolean>;
  cancelRide: (rideId: string) => Promise<boolean>;
  rateRide: (rideId: string, rating: number, review?: string) => Promise<boolean>;
  estimateFare: (params: any) => Promise<any | null>;
  fetchSavedPlaces: () => Promise<void>;
  updateSavedPlaces: (places: any[]) => Promise<boolean>;
  fetchEmergencyContacts: () => Promise<void>;
  updateEmergencyContacts: (contacts: any[]) => Promise<boolean>;
  fetchWallet: () => Promise<void>;
  initiateRazorpayPayment: (amount: number, type: 'RIDE_PAYMENT' | 'WALLET_RECHARGE', rideId?: string) => Promise<any>;
  verifyRazorpayPayment: (params: { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }) => Promise<boolean>;
  fetchRatings: () => Promise<void>;
  updatePassword: (password: string) => Promise<boolean>;
  validateCoupon: (params: { couponCode: string; cityCodeId: string; totalFare: number }) => Promise<any>;
  regenerateOtp: () => Promise<boolean>;
  clearActiveRide: () => void;
  clear: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

// ============ PROVIDER ============

export function UserProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(userReducer, initialState);
  const cache = CacheService.getInstance();
  const activeRideIdRef = React.useRef<string | null>(null);

  // Sync ref with state
  useEffect(() => {
    activeRideIdRef.current = state.activeRide?.id ?? null;
  }, [state.activeRide?.id]);

  const displayName = state.user?.name ?? '';
  const phone = state.user?.phone ?? '';
  const hasActiveRide = state.activeRide != null;

  const fetchProfile = useCallback(async (forceRefresh = false) => {
    if (!forceRefresh && cache.hasCache(CacheService.KEY_USER_PROFILE)) {
      const cached = cache.get<UserModel>(CacheService.KEY_USER_PROFILE);
      if (cached) {
        dispatch({ type: 'SET_USER', payload: cached });
        return;
      }
    }

    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await UserRepo.getProfile();
      if (response.success && response.data) {
        cache.set(CacheService.KEY_USER_PROFILE, response.data);
        dispatch({ type: 'SET_USER', payload: response.data });
      } else {
        // Fallback: load from local storage
        const userData = await Storage.getUserDetails();
        if (userData?.user) {
          const user = parseUserModel(userData.user);
          cache.set(CacheService.KEY_USER_PROFILE, user);
          dispatch({ type: 'SET_USER', payload: user });
        } else {
          dispatch({ type: 'SET_ERROR', payload: response.message || 'Failed to load profile' });
        }
      }
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message ?? String(e) });
    }
  }, []);

  const fetchVehicleTypes = useCallback(async (forceRefresh = false) => {
    if (!forceRefresh && cache.hasCache(CacheService.KEY_VEHICLE_TYPES)) {
      const cached = cache.get<VehicleTypeModel[]>(CacheService.KEY_VEHICLE_TYPES);
      if (cached) {
        dispatch({ type: 'SET_VEHICLE_TYPES', payload: cached });
        return;
      }
    }

    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await UserRepo.getVehicleTypes();
      if (response.success && response.data) {
        cache.set(CacheService.KEY_VEHICLE_TYPES, response.data);
        dispatch({ type: 'SET_VEHICLE_TYPES', payload: response.data });
      } else {
        dispatch({ type: 'SET_ERROR', payload: response.message });
      }
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message ?? String(e) });
    }
  }, []);

  const fetchActiveRide = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await UserRepo.getActiveRide();
      if (response.success && response.data) {
        console.log('fetchActiveRide: Syncing active ride', response.data.id);
        dispatch({ type: 'SET_ACTIVE_RIDE', payload: response.data });
        if (response.data.id) {
          SocketService.getInstance().emitRideJoin(response.data.id);
        }
      } else if (response.success) {
        // API returned success but no active ride
        // CRITICAL: Don't clear if we have a pending ride in state
        if (activeRideIdRef.current) {
          console.log('fetchActiveRide: API returned null but we have an active ride ref. NOT clearing.');
        } else {
          console.log('fetchActiveRide: API returned null and no local ride. Clearing.');
          dispatch({ type: 'SET_ACTIVE_RIDE', payload: null });
        }
      }
    } catch (e) {
      console.warn('fetchActiveRide: Failed', e);
    }
  }, []);

  // Setup socket listeners
  useEffect(() => {
    const socket = SocketService.getInstance();

    const onRideCreated = (data: any) => {
      const rideMap = data.ride ?? data;
      const ride = parseRideModel(rideMap);
      console.log('Socket: ride:created', ride.id);
      dispatch({ type: 'SET_ACTIVE_RIDE', payload: ride });
      if (ride.id) socket.emitRideJoin(ride.id);
    };

    const onRideAccepted = (data: any) => {
      const rideMap = data.ride ?? data;
      const ride = parseRideModel(rideMap);
      console.log('Socket: ride:accepted', ride.id);
      dispatch({ type: 'SET_ACTIVE_RIDE', payload: ride });
      if (ride.id) socket.emitRideJoin(ride.id);
    };

    const onRideAssigned = (data: any) => {
      const rideMap = data.ride ?? data;
      const ride = parseRideModel(rideMap);
      console.log('Socket: ride:assigned', ride.id);
      dispatch({ type: 'SET_ACTIVE_RIDE', payload: ride });
      if (ride.id) socket.emitRideJoin(ride.id);
    };

    const onRideArrived = (data: any) => {
      const rideMap = data.ride ?? data;
      const ride = parseRideModel(rideMap);
      dispatch({ type: 'SET_ACTIVE_RIDE', payload: ride });
    };

    const onRideStarted = (data: any) => {
      const rideMap = data.ride ?? data;
      const ride = parseRideModel(rideMap);
      dispatch({ type: 'SET_ACTIVE_RIDE', payload: ride });
    };

    const onRideCompleted = (data: any) => {
      const rideMap = data.ride ?? data;
      const ride = parseRideModel(rideMap);
      dispatch({ type: 'SET_ACTIVE_RIDE', payload: ride });
      if (ride.id) socket.emitRideLeave(ride.id);
    };

    const onRideCancelled = (data: any) => {
      const cancelledId = data.rideId ?? data.id ?? (data.ride?.id) ?? data.ride_id;
      console.log(`Socket: ride:cancelled received for ID: ${cancelledId}. Current active: ${activeRideIdRef.current}`);
      
      if (cancelledId && cancelledId === activeRideIdRef.current) {
        console.log('Socket: Clearing active ride (cancelled by partner)');
        dispatch({ type: 'SET_ACTIVE_RIDE', payload: null });
      }
    };

    const onRideUserCancelled = (data: any) => {
      const cancelledId = data.rideId ?? data.id ?? (data.ride?.id) ?? data.ride_id;
      console.log(`Socket: ride:user_cancelled received for ID: ${cancelledId}. Current active: ${activeRideIdRef.current}`);

      if (cancelledId && cancelledId === activeRideIdRef.current) {
        console.log('Socket: Clearing active ride (cancelled by user)');
        dispatch({ type: 'SET_ACTIVE_RIDE', payload: null });
      }
    };

    const onPartnerLocation = (data: any) => {
      try {
        const lat = Number(data.lat);
        const lng = Number(data.lng);
        if (!isNaN(lat) && !isNaN(lng)) {
          dispatch({ type: 'SET_PARTNER_LOCATION', payload: { lat, lng } });
        }
      } catch { }
    };

    socket.addListener('onRideCreated', onRideCreated);
    socket.addListener('onRideAccepted', onRideAccepted);
    socket.addListener('onRideAssigned', onRideAssigned);
    socket.addListener('onRideArrived', onRideArrived);
    socket.addListener('onRideStarted', onRideStarted);
    socket.addListener('onRideCompleted', onRideCompleted);
    socket.addListener('onRideCancelled', onRideCancelled);
    socket.addListener('onRideUserCancelled', onRideUserCancelled);
    socket.addListener('onPartnerLocation', onPartnerLocation);

    // Initial sync
    fetchActiveRide();

    return () => {
      socket.removeListener('onRideCreated', onRideCreated);
      socket.removeListener('onRideAccepted', onRideAccepted);
      socket.removeListener('onRideAssigned', onRideAssigned);
      socket.removeListener('onRideArrived', onRideArrived);
      socket.removeListener('onRideStarted', onRideStarted);
      socket.removeListener('onRideCompleted', onRideCompleted);
      socket.removeListener('onRideCancelled', onRideCancelled);
      socket.removeListener('onRideUserCancelled', onRideUserCancelled);
      socket.removeListener('onPartnerLocation', onPartnerLocation);
    };
  }, [fetchActiveRide]);

  const fetchRideHistory = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await UserRepo.getUserRides();
      if (response.success && response.data) {
        dispatch({ type: 'SET_RIDE_HISTORY', payload: response.data });
      } else {
        dispatch({ type: 'SET_ERROR', payload: response.message });
      }
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message ?? String(e) });
    }
  }, []);

  const bookRide = useCallback(async (body: Record<string, any>): Promise<boolean> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await UserRepo.createRide(body);
      if (response.success && response.data) {
        dispatch({ type: 'SET_ACTIVE_RIDE', payload: response.data });
        cache.invalidate(CacheService.KEY_USER_RIDES);
        // Join ride room immediately
        if (response.data.id) {
          SocketService.getInstance().emitRideJoin(response.data.id);
        }
        return true;
      } else {
        dispatch({ type: 'SET_ERROR', payload: response.message || 'Failed to book ride' });
        return false;
      }
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message ?? String(e) });
      return false;
    }
  }, []);

  const cancelRideFn = useCallback(async (rideId: string): Promise<boolean> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await UserRepo.cancelRide(rideId);
      if (response.success) {
        dispatch({ type: 'SET_ACTIVE_RIDE', payload: null });
        SocketService.getInstance().emitRideLeave(rideId);
        return true;
      } else {
        dispatch({ type: 'SET_ERROR', payload: response.message });
        return false;
      }
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message ?? String(e) });
      return false;
    }
  }, []);

  const rateRideFn = useCallback(async (rideId: string, rating: number, review?: string): Promise<boolean> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await UserRepo.rateRide(rideId, rating, review);
      dispatch({ type: 'SET_LOADING', payload: false });
      return response.success;
    } catch {
      dispatch({ type: 'SET_LOADING', payload: false });
      return false;
    }
  }, []);

  const estimateFare = useCallback(async (params: any): Promise<any | null> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await UserRepo.estimateFare(params);
      dispatch({ type: 'SET_LOADING', payload: false });
      if (response.success) {
        return response.data;
      }
      return null;
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message ?? String(e) });
      return null;
    }
  }, []);

  const fetchSavedPlaces = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await UserRepo.getSavedPlaces();
      if (response.success && response.data) {
        dispatch({ type: 'SET_SAVED_PLACES', payload: response.data });
      } else {
        dispatch({ type: 'SET_ERROR', payload: response.message });
      }
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message ?? String(e) });
    }
  }, []);

  const updateSavedPlaces = useCallback(async (places: any[]): Promise<boolean> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await UserRepo.updateSavedPlaces(places);
      if (response.success) {
        dispatch({ type: 'SET_SAVED_PLACES', payload: places });
        return true;
      }
      dispatch({ type: 'SET_ERROR', payload: response.message });
      return false;
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message ?? String(e) });
      return false;
    }
  }, []);

  const fetchEmergencyContacts = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await UserRepo.getEmergencyContacts();
      if (response.success && response.data) {
        dispatch({ type: 'SET_EMERGENCY_CONTACTS', payload: response.data });
      } else {
        dispatch({ type: 'SET_ERROR', payload: response.message });
      }
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message ?? String(e) });
    }
  }, []);

  const updateEmergencyContacts = useCallback(async (contacts: any[]): Promise<boolean> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await UserRepo.updateEmergencyContacts(contacts);
      if (response.success) {
        dispatch({ type: 'SET_EMERGENCY_CONTACTS', payload: contacts });
        return true;
      }
      dispatch({ type: 'SET_ERROR', payload: response.message });
      return false;
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message ?? String(e) });
      return false;
    }
  }, []);

  const fetchWallet = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const [summaryRes, historyRes] = await Promise.all([
        UserRepo.getWalletSummary(),
        PaymentRepo.getPaymentHistory()
      ]);
      if (summaryRes.success && summaryRes.data) {
        dispatch({ type: 'SET_WALLET_BALANCE', payload: summaryRes.data.balance || summaryRes.data.totalSpent || 0 });
      }
      if (historyRes.success && historyRes.data) {
        dispatch({ type: 'SET_TRANSACTIONS', payload: historyRes.data });
      }
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const initiateRazorpayPayment = useCallback(async (amount: number, type: 'RIDE_PAYMENT' | 'WALLET_RECHARGE', rideId?: string): Promise<any> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await PaymentRepo.initiatePayment({ amount, type, rideId });
      if (response.success) return response.data;
      dispatch({ type: 'SET_ERROR', payload: response.message });
      return null;
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message });
      return null;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const verifyRazorpayPayment = useCallback(async (params: { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }): Promise<boolean> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await PaymentRepo.verifyPayment(params);
      if (response.success) {
        await fetchWallet();
        return true;
      }
      dispatch({ type: 'SET_ERROR', payload: response.message });
      return false;
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message });
      return false;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [fetchWallet]);

  const fetchRatings = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await UserRepo.getUserRatings();
      if (response.success && response.data) {
        dispatch({ type: 'SET_RATINGS', payload: response.data || [] });
      }
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message });
    }
  }, []);

  const updatePassword = useCallback(async (password: string): Promise<boolean> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await UserRepo.updatePassword(password);
      dispatch({ type: 'SET_LOADING', payload: false });
      return response.success;
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message ?? String(e) });
      return false;
    }
  }, []);

  const validateCoupon = useCallback(async (params: { couponCode: string; cityCodeId: string; totalFare: number }): Promise<any> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await UserRepo.validateCoupon(params);
      dispatch({ type: 'SET_LOADING', payload: false });
      if (response.success) return response.data;
      dispatch({ type: 'SET_ERROR', payload: response.message });
      return null;
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message });
      return null;
    }
  }, []);

  const regenerateOtp = useCallback(async (): Promise<boolean> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await UserRepo.regenerateOtp();
      dispatch({ type: 'SET_LOADING', payload: false });
      return response.success;
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message });
      return false;
    }
  }, []);

  const clearActiveRide = useCallback(() => {
    dispatch({ type: 'SET_ACTIVE_RIDE', payload: null });
  }, []);

  const clear = useCallback(() => {
    cache.invalidate(CacheService.KEY_USER_PROFILE);
    cache.invalidate(CacheService.KEY_USER_RIDES);
    cache.invalidate(CacheService.KEY_VEHICLE_TYPES);
    dispatch({ type: 'CLEAR' });
  }, []);

  const value: UserContextType = {
    ...state,
    displayName,
    phone,
    hasActiveRide,
    fetchProfile,
    fetchVehicleTypes,
    fetchActiveRide,
    fetchRideHistory,
    bookRide,
    cancelRide: cancelRideFn,
    rateRide: rateRideFn,
    estimateFare,
    fetchSavedPlaces,
    updateSavedPlaces,
    fetchEmergencyContacts,
    updateEmergencyContacts,
    fetchWallet,
    initiateRazorpayPayment,
    verifyRazorpayPayment,
    fetchRatings,
    updatePassword,
    validateCoupon,
    regenerateOtp,
    clearActiveRide,
    clear,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

// ============ HOOK ============

export function useUser(): UserContextType {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}

export default UserContext;
