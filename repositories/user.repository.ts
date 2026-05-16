/**
 * User repository — API calls for user/customer actions
 * Converted from Flutter: lib/repositories/user_repository.dart
 */

import * as Api from '../services/api';
import * as Storage from '../services/storage';
import { URLEndPoints } from '../constants/urls';
import { ApiResponse, FareEstimate } from '../types/api.types';
import { UserModel, parseUserModel } from '../types/user.types';
import { RideModel, parseRideModel, VehicleTypeModel, parseVehicleTypeModel } from '../types/ride.types';

/** Get the correct profile URL based on the logged-in role */
async function getProfileUrl(): Promise<string> {
  const role = await Storage.getUserRole();
  if (role === 'PARTNER') return URLEndPoints.partnerProfile;
  return URLEndPoints.userProfile;
}

/** Fetch user profile */
export async function getProfile(): Promise<ApiResponse<UserModel>> {
  try {
    const url = await getProfileUrl();
    const response = await Api.getWithAuth(url);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data ? parseUserModel(response.data) : undefined,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Update user profile */
export async function updateProfile(params: {
  name?: string;
  email?: string;
  profileImage?: string;
}): Promise<ApiResponse<UserModel>> {
  try {
    const body: Record<string, any> = {};
    if (params.name) body.name = params.name;
    if (params.email) body.email = params.email;
    if (params.profileImage) body.profileImage = params.profileImage;

    const url = await getProfileUrl();
    const response = await Api.putWithAuth(url, body);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data ? parseUserModel(response.data) : undefined,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Update user password */
export async function updatePassword(password: string): Promise<ApiResponse> {
  try {
    const response = await Api.putWithAuth(URLEndPoints.userUpdatePassword, { password });
    return {
      success: response.success ?? false,
      message: response.message ?? '',
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get vehicle types */
export async function getVehicleTypes(): Promise<ApiResponse<VehicleTypeModel[]>> {
  try {
    const response = await Api.get(URLEndPoints.vehicleTypes);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data
        ? (response.data as any[]).map(parseVehicleTypeModel)
        : undefined,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Create new ride */
export async function createRide(body: Record<string, any>): Promise<ApiResponse<RideModel>> {
  try {
    const response = await Api.postWithAuth(URLEndPoints.userCreateRide, body);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data ? parseRideModel(response.data) : undefined,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Create a ride on behalf of a customer (Manual Booking) */
export async function createManualRide(params: {
  pickupAddress: string;
  dropAddress: string;
  vehicleTypeId: string;
  scheduledDateTime: string;
}): Promise<ApiResponse<RideModel>> {
  try {
    const response = await Api.postWithAuth(URLEndPoints.userManualRide, params);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data ? parseRideModel(response.data) : undefined,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Estimate ride fare */
export async function estimateFare(params: {
  pickupLat: number;
  pickupLng: number;
  dropLat: number;
  dropLng: number;
  cityCodeId: string;
  couponCode?: string;
  rideType?: string;
}): Promise<ApiResponse<any>> {
  try {
    const response = await Api.postWithAuth(URLEndPoints.userEstimateFare, params);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get user rides */
export async function getUserRides(status?: string): Promise<ApiResponse<RideModel[]>> {
  try {
    let url = URLEndPoints.userAllRides;
    if (status) url += `?status=${status}`;
    const response = await Api.getWithAuth(url);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data
        ? (response.data as any[]).map(parseRideModel)
        : undefined,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get active ride */
export async function getActiveRide(): Promise<ApiResponse<RideModel>> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.userActiveRide);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data ? parseRideModel(response.data) : undefined,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Cancel a ride */
export async function cancelRide(rideId: string): Promise<ApiResponse> {
  try {
    const response = await Api.postWithAuth(URLEndPoints.userCancelRide(rideId), {});
    return {
      success: response.success ?? false,
      message: response.message ?? '',
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Rate a ride */
export async function rateRide(rideId: string, rating: number, review?: string): Promise<ApiResponse> {
  try {
    const body: Record<string, any> = { rating };
    if (review) body.review = review;
    const response = await Api.postWithAuth(URLEndPoints.userRateRide(rideId), body);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Complete a ride (Manual Flow) */
export async function completeRide(rideId: string, userOtp: string): Promise<ApiResponse> {
  try {
    const response = await Api.postWithAuth(URLEndPoints.userCompleteRide(rideId), { userOtp });
    return {
      success: response.success ?? false,
      message: response.message ?? '',
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get ride summary */
export async function getRideSummary(): Promise<ApiResponse> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.userRideSummary);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get spend summary */
export async function getSpendSummary(): Promise<ApiResponse> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.userSpendSummary);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get saved places */
export async function getSavedPlaces(): Promise<ApiResponse> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.userSavedPlaces);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Update saved places */
export async function updateSavedPlaces(body: any): Promise<ApiResponse> {
  try {
    const response = await Api.putWithAuth(URLEndPoints.userSavedPlaces, body);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get emergency contacts */
export async function getEmergencyContacts(): Promise<ApiResponse> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.userEmergencyContacts);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Update emergency contacts */
export async function updateEmergencyContacts(body: any): Promise<ApiResponse> {
  try {
    const response = await Api.putWithAuth(URLEndPoints.userEmergencyContacts, body);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}
/** Get user wallet summary */
export async function getWalletSummary(): Promise<ApiResponse> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.userSpendSummary);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get user ratings/reviews */
export async function getUserRatings(): Promise<ApiResponse> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.ratings);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Validate coupon */
export async function validateCoupon(params: {
  couponCode: string;
  cityCodeId: string;
  totalFare: number;
}): Promise<ApiResponse> {
  try {
    const response = await Api.postWithAuth(URLEndPoints.userValidateCoupon, params);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Regenerate OTP */
export async function regenerateOtp(): Promise<ApiResponse> {
  try {
    const response = await Api.postWithAuth(URLEndPoints.userRegenerateOtp, {});
    return {
      success: response.success ?? false,
      message: response.message ?? '',
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get user's unique OTP */
export async function getUniqueOtp(): Promise<ApiResponse<{ otp: string }>> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.userUniqueOtp);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}
