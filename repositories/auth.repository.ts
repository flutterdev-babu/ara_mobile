/**
 * Auth repository — API calls for authentication
 * Converted from Flutter: lib/repositories/auth_repository.dart
 */

import * as Api from '../services/api';
import { URLEndPoints } from '../constants/urls';
import { ApiResponse, AuthResponse, OtpResponse, parseAuthResponse } from '../types/api.types';
import { UserModel, RiderModel, PartnerModel, parseUserModel, parseRiderModel, parsePartnerModel } from '../types/user.types';



/** Register a new user (customer) */
export async function registerUser(params: {
  name: string;
  phone: string;
  email?: string;
  password?: string;
  profileImage?: string;
}): Promise<ApiResponse<UserModel>> {
  try {
    const body: Record<string, any> = {
      name: params.name,
      phone: params.phone,
    };
    if (params.email) body.email = params.email;
    if (params.password) body.password = params.password;
    if (params.profileImage) body.profileImage = params.profileImage;

    const response = await Api.post(URLEndPoints.registerUser, body);

    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data ? parseUserModel(response.data) : undefined,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}



/** Register a new partner/captain */
export async function registerPartner(params: {
  name: string;
  phone: string;
  password: string;
  email?: string;
  cityCodeId: string;
  hasOwnVehicle: boolean;
  ownVehicleNumber?: string;
  ownVehicleModel?: string;
  ownVehicleTypeId?: string;
}): Promise<ApiResponse<PartnerModel>> {
  try {
    const body: Record<string, any> = {
      name: params.name,
      phone: params.phone,
      password: params.password,
      cityCodeId: params.cityCodeId,
      hasOwnVehicle: params.hasOwnVehicle,
    };
    if (params.email) body.email = params.email;
    if (params.ownVehicleNumber) body.ownVehicleNumber = params.ownVehicleNumber;
    if (params.ownVehicleModel) body.ownVehicleModel = params.ownVehicleModel;
    if (params.ownVehicleTypeId) body.ownVehicleTypeId = params.ownVehicleTypeId;

    const response = await Api.post(URLEndPoints.registerPartner, body);

    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data ? parsePartnerModel(response.data) : undefined,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Login partner (Captain) with phone + password */
export async function loginPartner(params: {
  phone: string;
  password: string;
}): Promise<ApiResponse<AuthResponse>> {
  try {
    const body = { phone: params.phone, password: params.password };

    const response = await Api.post(URLEndPoints.loginPartner, body);

    return {
      success: response.success ?? false,
      message: response.message ?? response.data?.message ?? '',
      data: response.data ? parseAuthResponse(response.data, 'PARTNER') : undefined,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}


/** Login user with email + password */
export async function loginUser(params: {
  email: string;
  password?: string;
}): Promise<ApiResponse<AuthResponse>> {
  try {
    const body = { email: params.email, password: params.password };
    const response = await Api.post(URLEndPoints.loginUser, body);

    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data ? parseAuthResponse(response.data, 'USER') : undefined,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Send OTP to phone number */
export async function sendOtp(params: {
  phone: string;
  role: string;
}): Promise<ApiResponse<OtpResponse>> {
  try {
    const body = { phone: params.phone, role: params.role };
    const response = await Api.post(URLEndPoints.sendOtp, body);

    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data ? { requestId: response.data.requestId ?? '' } : undefined,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Verify OTP and complete login */
export async function verifyOtp(params: {
  phone: string;
  role: string;
  code: string;
}): Promise<ApiResponse<AuthResponse>> {
  try {
    const body = { phone: params.phone, role: params.role, code: params.code };
    const response = await Api.post(URLEndPoints.verifyOtp, body);

    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data ? parseAuthResponse(response.data, params.role) : undefined,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}
