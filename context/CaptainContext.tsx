/**
 * Captain context — state management for captain/partner
 * Converted from Flutter: lib/viewmodel/captain_viewmodel.dart
 * Manages online status, ride requests, active ride, earnings, socket events
 */

import React, { createContext, useContext, useReducer, useCallback, useEffect, ReactNode } from 'react';
import { PartnerModel, parsePartnerModel } from '../types/user.types';
import { RideModel, parseRideModel } from '../types/ride.types';
import * as CaptainRepo from '../repositories/captain.repository';
import * as UserRepo from '../repositories/user.repository';
import * as Location from 'expo-location';
import SocketService from '../services/socket';
import CacheService from '../services/cache';

// ============ STATE ============

interface CaptainState {
  isLoading: boolean;
  error: string | null;
  partner: PartnerModel | null;
  isOnline: boolean;
  availableRides: RideModel[];
  currentRide: RideModel | null;
  riderRides: RideModel[];
  earnings: any;
  dashboard: any;
  selectedRide: RideModel | null;
}

const initialState: CaptainState = {
  isLoading: false,
  error: null,
  partner: null,
  isOnline: false,
  availableRides: [],
  currentRide: null,
  riderRides: [],
  earnings: null,
  dashboard: null,
  selectedRide: null,
};

// ============ ACTIONS ============

type CaptainAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_PARTNER'; payload: PartnerModel | null }
  | { type: 'SET_ONLINE'; payload: boolean }
  | { type: 'SET_AVAILABLE_RIDES'; payload: RideModel[] }
  | { type: 'ADD_AVAILABLE_RIDE'; payload: RideModel }
  | { type: 'REMOVE_AVAILABLE_RIDE'; payload: string }
  | { type: 'SET_CURRENT_RIDE'; payload: RideModel | null }
  | { type: 'SET_RIDER_RIDES'; payload: RideModel[] }
  | { type: 'SET_EARNINGS'; payload: any }
  | { type: 'SET_DASHBOARD'; payload: any }
  | { type: 'SET_SELECTED_RIDE'; payload: RideModel | null }
  | { type: 'CLEAR' };

function captainReducer(state: CaptainState, action: CaptainAction): CaptainState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    case 'SET_PARTNER':
      return { ...state, partner: action.payload, isLoading: false };
    case 'SET_ONLINE':
      return { ...state, isOnline: action.payload };
    case 'SET_AVAILABLE_RIDES':
      return { ...state, availableRides: action.payload, isLoading: false };
    case 'ADD_AVAILABLE_RIDE':
      if (state.availableRides.some(r => r.id === action.payload.id)) return state;
      return { ...state, availableRides: [action.payload, ...state.availableRides] };
    case 'REMOVE_AVAILABLE_RIDE':
      return { ...state, availableRides: state.availableRides.filter(r => r.id !== action.payload) };
    case 'SET_CURRENT_RIDE':
      return { ...state, currentRide: action.payload, isLoading: false };
    case 'SET_RIDER_RIDES':
      return { ...state, riderRides: action.payload, isLoading: false };
    case 'SET_EARNINGS':
      return { ...state, earnings: action.payload, isLoading: false };
    case 'SET_DASHBOARD':
      return { ...state, dashboard: action.payload, isLoading: false };
    case 'SET_SELECTED_RIDE':
      return { ...state, selectedRide: action.payload, isLoading: false };
    case 'CLEAR':
      return { ...initialState };
    default:
      return state;
  }
}

// ============ CONTEXT TYPE ============

interface CaptainContextType extends CaptainState {
  displayName: string;
  vehicleNumber: string;
  rating: number;
  fetchProfile: () => Promise<void>;
  toggleOnlineStatus: (lat?: number, lng?: number) => Promise<boolean>;
  fetchDashboard: () => Promise<void>;
  fetchAvailableRides: (lat: number, lng: number) => Promise<void>;
  acceptRide: (rideId: string) => Promise<boolean>;
  markArrived: (rideId: string) => Promise<boolean>;
  startTrip: (rideId: string, otp?: string, startingKm?: number) => Promise<boolean>;
  completeRide: (rideId: string, endingKm?: number) => Promise<boolean>;
  cancelRide: (rideId: string) => Promise<boolean>;
  fetchRides: (status?: string) => Promise<void>;
  fetchRideById: (id: string) => Promise<void>;
  fetchEarnings: () => Promise<void>;
  rateRide: (rideId: string, rating: number, comment?: string) => Promise<boolean>;
  updatePassword: (password: string) => Promise<boolean>;
  clearCurrentRide: () => void;
  clear: () => void;
}

const CaptainContext = createContext<CaptainContextType | undefined>(undefined);

// ============ PROVIDER ============

export function CaptainProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(captainReducer, initialState);
  const cache = CacheService.getInstance();

  // Socket listeners
  useEffect(() => {
    const socket = SocketService.getInstance();

    const onNewRideRequest = (data: any) => {
      const rideMap = data.ride ?? data;
      try {
        const ride = parseRideModel(rideMap);
        dispatch({ type: 'ADD_AVAILABLE_RIDE', payload: ride });
      } catch { }
    };

    const onRideUserCancelled = (data: any) => {
      const rideMap = data.ride ?? data;
      const cancelledId = rideMap.id ?? data.rideId;
      dispatch({ type: 'REMOVE_AVAILABLE_RIDE', payload: cancelledId });
    };

    const onRideAssigned = (data: any) => {
      const rideMap = data.ride ?? data;
      const ride = parseRideModel(rideMap);
      socket.emitRideJoin(ride.id);
      dispatch({ type: 'SET_CURRENT_RIDE', payload: ride });
    };

    const onRideCompleted = (data: any) => {
      dispatch({ type: 'SET_CURRENT_RIDE', payload: null });
    };

    socket.addListener('onNewRideRequest', onNewRideRequest);
    socket.addListener('onRideUserCancelled', onRideUserCancelled);
    socket.addListener('onRideAssigned', onRideAssigned);
    socket.addListener('onRideCompleted', onRideCompleted);

    return () => {
      socket.removeListener('onNewRideRequest', onNewRideRequest);
      socket.removeListener('onRideUserCancelled', onRideUserCancelled);
      socket.removeListener('onRideAssigned', onRideAssigned);
      socket.removeListener('onRideCompleted', onRideCompleted);
    };
  }, []);

  // Location update timer
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (state.isOnline) {
      interval = setInterval(async () => {
        try {
          const { status } = await Location.requestForegroundPermissionsAsync();
          if (status !== 'granted') return;

          const location = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });

          const socket = SocketService.getInstance();
          socket.emitLocationUpdate(
            location.coords.latitude,
            location.coords.longitude,
            state.currentRide?.id
          );
          console.log(`📡 Emitted real location: ${location.coords.latitude}, ${location.coords.longitude}`);
        } catch (err) {
          console.warn('Failed to get real location, using fallback');
          const socket = SocketService.getInstance();
          socket.emitLocationUpdate(12.9716, 77.5946, state.currentRide?.id);
        }
      }, 10000); // 10 seconds to save battery
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [state.isOnline, state.currentRide?.id]);

  const displayName = state.partner?.name ?? '';
  const vehicleNumber = state.partner?.vehicle?.registrationNumber ?? '';
  const rating = state.partner?.rating ?? 5.0;

  const fetchProfile = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await CaptainRepo.getProfile();
      if (response.success && response.data) {
        const isOnline = response.data.isOnline ?? false;
        dispatch({ type: 'SET_PARTNER', payload: response.data });
        dispatch({ type: 'SET_ONLINE', payload: isOnline });
        
        if (isOnline) {
          SocketService.getInstance().emitPartnerOnline();
        }
      } else {
        dispatch({ type: 'SET_ERROR', payload: response.message });
      }
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message ?? String(e) });
    }
  }, []);

  const toggleOnlineStatus = useCallback(async (lat?: number, lng?: number): Promise<boolean> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    const newStatus = !state.isOnline;
    try {
      const response = await CaptainRepo.toggleOnlineStatus(newStatus, lat, lng);
      dispatch({ type: 'SET_LOADING', payload: false });
      if (response.success) {
        dispatch({ type: 'SET_ONLINE', payload: newStatus });
        const socket = SocketService.getInstance();
        if (newStatus) {
          socket.emitPartnerOnline();
        } else {
          socket.emitPartnerOffline();
        }
        return true;
      } else {
        dispatch({ type: 'SET_ERROR', payload: response.message });
        return false;
      }
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message ?? String(e) });
      return false;
    }
  }, [state.isOnline]);

  const fetchDashboard = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await CaptainRepo.getDashboard();
      if (response.success && response.data) {
        dispatch({ type: 'SET_DASHBOARD', payload: response.data });
      } else {
        dispatch({ type: 'SET_ERROR', payload: response.message });
      }
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message ?? String(e) });
    }
  }, []);

  const fetchAvailableRides = useCallback(async (lat: number, lng: number) => {
    if (!state.isOnline) {
      dispatch({ type: 'SET_AVAILABLE_RIDES', payload: [] });
      return;
    }
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await CaptainRepo.getAvailableRides(lat, lng);
      if (response.success && response.data) {
        dispatch({ type: 'SET_AVAILABLE_RIDES', payload: response.data });
      } else {
        dispatch({ type: 'SET_ERROR', payload: response.message });
      }
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message ?? String(e) });
    }
  }, [state.isOnline]);

  const acceptRide = useCallback(async (rideId: string): Promise<boolean> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await CaptainRepo.acceptRide(rideId);
      if (response.success && response.data) {
        dispatch({ type: 'SET_CURRENT_RIDE', payload: response.data });
        dispatch({ type: 'REMOVE_AVAILABLE_RIDE', payload: rideId });
        SocketService.getInstance().emitRideJoin(rideId);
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

  const markArrived = useCallback(async (rideId: string) =>
    updateStatus(rideId, 'ARRIVED', dispatch), []);

  const startTrip = useCallback(async (rideId: string, otp?: string, startingKm?: number) =>
    updateStatus(rideId, 'STARTED', dispatch, otp, startingKm), []);

  const completeRide = useCallback(async (rideId: string, endingKm?: number) =>
    updateStatus(rideId, 'COMPLETED', dispatch, undefined, undefined, endingKm), []);

  const cancelRideFn = useCallback(async (rideId: string) =>
    updateStatus(rideId, 'CANCELLED', dispatch), []);

  const fetchRides = useCallback(async (status?: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await CaptainRepo.getRides({ status });
      if (response.success && response.data) {
        dispatch({ type: 'SET_RIDER_RIDES', payload: response.data });
      } else {
        dispatch({ type: 'SET_ERROR', payload: response.message });
      }
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message ?? String(e) });
    }
  }, []);

  const fetchRideById = useCallback(async (id: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await CaptainRepo.getRideById(id);
      if (response.success && response.data) {
        dispatch({ type: 'SET_SELECTED_RIDE', payload: response.data });
      } else {
        dispatch({ type: 'SET_ERROR', payload: response.message });
      }
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message ?? String(e) });
    }
  }, []);

  const fetchEarnings = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await CaptainRepo.getEarnings();
      if (response.success && response.data) {
        dispatch({ type: 'SET_EARNINGS', payload: response.data });
      } else {
        dispatch({ type: 'SET_ERROR', payload: response.message });
      }
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message ?? String(e) });
    }
  }, []);

  const rateRide = useCallback(async (rideId: string, rating: number, comment?: string): Promise<boolean> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await CaptainRepo.rateRide(rideId, rating, comment);
      dispatch({ type: 'SET_LOADING', payload: false });
      return response.success;
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message ?? String(e) });
      return false;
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

  const clearCurrentRide = useCallback(() => {
    dispatch({ type: 'SET_CURRENT_RIDE', payload: null });
  }, []);

  const clear = useCallback(() => {
    cache.invalidateMany([
      CacheService.KEY_RIDER_PROFILE,
      CacheService.KEY_RIDER_RIDES,
      CacheService.KEY_PARTNER_DASHBOARD,
      CacheService.KEY_PARTNER_EARNINGS,
    ]);
    dispatch({ type: 'CLEAR' });
  }, []);

  const value: CaptainContextType = {
    ...state,
    displayName,
    vehicleNumber,
    rating,
    fetchProfile,
    toggleOnlineStatus,
    fetchDashboard,
    fetchAvailableRides,
    acceptRide,
    markArrived,
    startTrip,
    completeRide,
    cancelRide: cancelRideFn,
    fetchRides,
    fetchRideById,
    fetchEarnings,
    rateRide,
    updatePassword,
    clearCurrentRide,
    clear,
  };

  return <CaptainContext.Provider value={value}>{children}</CaptainContext.Provider>;
}

// ============ HELPERS ============

async function updateStatus(
  rideId: string,
  status: string,
  dispatch: React.Dispatch<CaptainAction>,
  otp?: string,
  startingKm?: number,
  endingKm?: number,
): Promise<boolean> {
  dispatch({ type: 'SET_LOADING', payload: true });
  try {
    const response = await CaptainRepo.updateRideStatus({
      rideId,
      status,
      userOtp: otp,
      startingKm,
      endingKm,
    });
    if (response.success && response.data) {
      if (status === 'COMPLETED' || status === 'CANCELLED') {
        SocketService.getInstance().emitRideLeave(rideId);
        dispatch({ type: 'SET_CURRENT_RIDE', payload: status === 'CANCELLED' ? null : response.data });
      } else {
        dispatch({ type: 'SET_CURRENT_RIDE', payload: response.data });
      }
      return true;
    } else {
      dispatch({ type: 'SET_ERROR', payload: response.message });
      return false;
    }
  } catch (e: any) {
    dispatch({ type: 'SET_ERROR', payload: e.message ?? String(e) });
    return false;
  }
}

// ============ HOOK ============

export function useCaptain(): CaptainContextType {
  const context = useContext(CaptainContext);
  if (!context) {
    throw new Error('useCaptain must be used within a CaptainProvider');
  }
  return context;
}

export default CaptainContext;
