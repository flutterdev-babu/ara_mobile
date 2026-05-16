/**
 * Auth context — state management for authentication
 * Converted from Flutter: lib/viewmodel/auth_viewmodel.dart
 * Uses React Context + useReducer (replaces Provider + ChangeNotifier)
 */

import React, { createContext, useContext, useReducer, useCallback, ReactNode } from 'react';
import { UserModel, RiderModel, PartnerModel } from '../types/user.types';
import { UserRole } from '../types/api.types';
import * as Storage from '../services/storage';
import * as AuthRepo from '../repositories/auth.repository';
import SocketService from '../services/socket';
import CacheService from '../services/cache';

// ============ STATE ============

interface AuthState {
  isLoading: boolean;
  error: string | null;
  selectedRole: UserRole;
  user: UserModel | null;
  rider: RiderModel | null;
  partner: PartnerModel | null;
  isLoggedIn: boolean;
  isPhoneNotRegistered: boolean;
}

const initialState: AuthState = {
  isLoading: false,
  error: null,
  selectedRole: 'USER',
  user: null,
  rider: null,
  partner: null,
  isLoggedIn: false,
  isPhoneNotRegistered: false,
};

// ============ ACTIONS ============

type AuthAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_ROLE'; payload: UserRole }
  | { type: 'CLEAR_ERROR' }
  | { type: 'SET_AUTH'; payload: Partial<AuthState> }
  | { type: 'LOGOUT' };

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    case 'SET_ROLE':
      return { ...state, selectedRole: action.payload };
    case 'CLEAR_ERROR':
      return { ...state, error: null, isPhoneNotRegistered: false };
    case 'SET_AUTH':
      return { ...state, ...action.payload, isLoading: false };
    case 'LOGOUT':
      return { ...initialState };
    default:
      return state;
  }
}

// ============ CONTEXT ============

interface AuthContextType extends AuthState {
  isCustomer: boolean;
  isCaptain: boolean;
  setRole: (role: UserRole) => void;
  toggleRole: () => void;
  clearError: () => void;
  checkAuthStatus: () => Promise<void>;
  sendOtp: (phone: string) => Promise<boolean>;
  verifyOtp: (phone: string, code: string) => Promise<boolean>;
  registerUser: (params: { name: string; phone: string; email?: string; password?: string; profileImage?: string }) => Promise<boolean>;
  registerPartner: (params: {
    name: string; companyName: string; phone: string; password: string; cityCodeId: string; email?: string;
  }) => Promise<boolean>;
  loginWithPassword: (phone: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ============ PROVIDER ============

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const isCustomer = state.selectedRole === 'USER';
  const isCaptain = state.selectedRole === 'PARTNER' || state.selectedRole === 'RIDER';

  const setRole = useCallback((role: UserRole) => {
    dispatch({ type: 'SET_ROLE', payload: role });
  }, []);

  const toggleRole = useCallback(() => {
    dispatch({
      type: 'SET_ROLE',
      payload: state.selectedRole === 'USER' ? 'PARTNER' : 'USER',
    });
  }, [state.selectedRole]);

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  const checkAuthStatus = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const token = await Storage.getAuthToken();
      const role = await Storage.getUserRole();

      if (token && token.length > 0 && role) {
        dispatch({
          type: 'SET_AUTH',
          payload: { isLoggedIn: true, selectedRole: role as UserRole },
        });
        // Initialize socket if token exists
        await SocketService.getInstance().init();
      } else {
        dispatch({ type: 'SET_AUTH', payload: { isLoggedIn: false } });
      }
    } catch {
      dispatch({ type: 'SET_AUTH', payload: { isLoggedIn: false } });
    }
  }, []);

  const sendOtp = useCallback(async (phone: string): Promise<boolean> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'CLEAR_ERROR' });

    try {
      const response = await AuthRepo.sendOtp({ phone, role: state.selectedRole });

      const isSuccessful =
        response.success ||
        response.message.toLowerCase().includes('otp sent') ||
        response.message.toLowerCase().includes('success');

      if (isSuccessful) {
        dispatch({ type: 'SET_AUTH', payload: { isPhoneNotRegistered: false } });
        return true;
      } else {
        const errorMsg = response.message || 'Failed to send OTP';
        const notRegistered = errorMsg.toLowerCase().includes('not registered');
        dispatch({
          type: 'SET_AUTH',
          payload: { error: errorMsg, isPhoneNotRegistered: notRegistered },
        });
        return false;
      }
    } catch (e: any) {
      const errorMsg = `Failed to send OTP: ${e.message ?? e}`;
      const notRegistered = errorMsg.toLowerCase().includes('not registered');
      dispatch({
        type: 'SET_AUTH',
        payload: { error: errorMsg, isPhoneNotRegistered: notRegistered },
      });
      return false;
    }
  }, [state.selectedRole]);

  const verifyOtp = useCallback(async (phone: string, code: string): Promise<boolean> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'CLEAR_ERROR' });

    try {
      const response = await AuthRepo.verifyOtp({ phone, role: state.selectedRole, code });

      const isSuccessful =
        response.success ||
        (response.message.toLowerCase().includes('success') && response.data != null);

      if (isSuccessful && response.data) {
        const authResponse = response.data;

        // Save token and role
        await Storage.saveAuthToken(authResponse.token);
        await Storage.saveUserRole(state.selectedRole);

        const updates: Partial<AuthState> = { isLoggedIn: true };

        if (state.selectedRole === 'PARTNER' && authResponse.partner) {
          updates.partner = authResponse.partner;
          updates.selectedRole = 'PARTNER';
          await Storage.saveUserData({
            token: authResponse.token,
            user: authResponse.partner,
          });
        } else if (state.selectedRole === 'USER') {
          if (authResponse.user) {
            updates.user = authResponse.user;
            await Storage.saveUserData({
              token: authResponse.token,
              user: authResponse.user,
            });
          } else if (authResponse.rider) {
            updates.rider = authResponse.rider;
            await Storage.saveUserData({
              token: authResponse.token,
              user: authResponse.rider,
            });
          }
        }

        await SocketService.getInstance().init();

        dispatch({ type: 'SET_AUTH', payload: updates });
        return true;
      } else {
        dispatch({
          type: 'SET_ERROR',
          payload: response.message || 'Invalid OTP. Please try again.',
        });
        return false;
      }
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: `Verification failed: ${e.message ?? e}` });
      return false;
    }
  }, [state.selectedRole]);

  const registerUserFn = useCallback(async (params: {
    name: string; phone: string; email?: string; password?: string; profileImage?: string;
  }): Promise<boolean> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'CLEAR_ERROR' });

    try {
      const response = await AuthRepo.registerUser(params);
      if (response.success && response.data) {
        dispatch({ type: 'SET_AUTH', payload: { user: response.data } });
        return true;
      } else {
        dispatch({ type: 'SET_ERROR', payload: response.message || 'Registration failed' });
        return false;
      }
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message ?? String(e) });
      return false;
    }
  }, []);

  const registerPartnerFn = useCallback(async (params: {
    name: string; companyName: string; phone: string; password: string; cityCodeId: string; email?: string;
  }): Promise<boolean> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'CLEAR_ERROR' });

    try {
      const response = await AuthRepo.registerPartner({
        ...params,
        hasOwnVehicle: false,
      });
      if (response.success && response.data) {
        dispatch({ type: 'SET_AUTH', payload: { partner: response.data } });
        return true;
      } else {
        dispatch({ type: 'SET_ERROR', payload: response.message || 'Registration failed' });
        return false;
      }
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: e.message ?? String(e) });
      return false;
    }
  }, []);

  const loginWithPassword = useCallback(async (identifier: string, password: string): Promise<boolean> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'CLEAR_ERROR' });

    try {
      let response;
      if (state.selectedRole === 'PARTNER') {
        response = await AuthRepo.loginPartner({ phone: identifier, password });
      } else {
        response = await AuthRepo.loginUser({ email: identifier, password });
      }

      if (response.success && response.data) {
        const authResponse = response.data;

        console.log(`🚀 LOGIN SUCCESS! TOKEN: ${authResponse.token}`);
        await Storage.saveAuthToken(authResponse.token);
        await Storage.saveUserRole(state.selectedRole);

        if (state.selectedRole === 'PARTNER' && authResponse.partner) {
          await Storage.saveUserData({
            token: authResponse.token,
            user: authResponse.partner,
          });
        } else if (state.selectedRole === 'USER') {
          if (authResponse.user) {
            await Storage.saveUserData({
              token: authResponse.token,
              user: authResponse.user,
            });
          } else if (authResponse.rider) {
            await Storage.saveUserData({
              token: authResponse.token,
              user: authResponse.rider,
            });
          }
        }

        await SocketService.getInstance().init();

        dispatch({
          type: 'SET_AUTH',
          payload: {
            isLoggedIn: true,
            selectedRole: state.selectedRole,
            partner: authResponse.partner ?? null,
            user: authResponse.user ?? null,
            rider: authResponse.rider ?? null,
          },
        });
        return true;
      } else {
        dispatch({
          type: 'SET_ERROR',
          payload: response.message || 'Login failed',
        });
        return false;
      }
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', payload: `An unexpected error occurred: ${e.message ?? e}` });
      return false;
    }
  }, [state.selectedRole]);

  const logout = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    CacheService.getInstance().invalidateAll();
    SocketService.getInstance().disconnect();
    await Storage.clearAll();
    dispatch({ type: 'LOGOUT' });
  }, []);

  const value: AuthContextType = {
    ...state,
    isCustomer,
    isCaptain,
    setRole,
    toggleRole,
    clearError,
    checkAuthStatus,
    sendOtp,
    verifyOtp,
    registerUser: registerUserFn,
    registerPartner: registerPartnerFn,
    loginWithPassword,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ============ HOOK ============

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
