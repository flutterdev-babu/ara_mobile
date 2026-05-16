/**
 * Captain/Partner repository — API calls
 * Converted from Flutter: lib/repositories/partner_repository.dart
 */

import * as Api from '../services/api';
import { URLEndPoints } from '../constants/urls';
import { ApiResponse } from '../types/api.types';
import { RideModel, parseRideModel } from '../types/ride.types';
import { PartnerModel, parsePartnerModel } from '../types/user.types';

/** Fetch partner profile */
export async function getProfile(): Promise<ApiResponse<PartnerModel>> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.partnerProfile);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data ? parsePartnerModel(response.data) : undefined,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Update partner profile */
export async function updateProfile(body: Record<string, any>): Promise<ApiResponse<PartnerModel>> {
  try {
    const response = await Api.putWithAuth(URLEndPoints.partnerProfile, body);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data ? parsePartnerModel(response.data) : undefined,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Toggle online/offline status */
export async function toggleOnlineStatus(isOnline: boolean, lat?: number, lng?: number): Promise<ApiResponse> {
  try {
    const body: Record<string, any> = { isOnline };
    if (isOnline && lat && lng) {
      body.lat = lat;
      body.lng = lng;
    }
    const response = await Api.putWithAuth(URLEndPoints.partnerOnlineStatus, body);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Update GPS location */
export async function updateLocation(lat: number, lng: number): Promise<ApiResponse> {
  try {
    const response = await Api.putWithAuth(URLEndPoints.partnerLocation, { lat, lng });
    return {
      success: response.success ?? false,
      message: response.message ?? '',
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get dashboard data */
export async function getDashboard(): Promise<ApiResponse> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.partnerDashboard);
    const dashboardData = response.data?.dashboard ?? response.data;
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: dashboardData,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get available rides */
export async function getAvailableRides(lat: number, lng: number): Promise<ApiResponse> {
  try {
    const response = await Api.getWithAuth(`${URLEndPoints.partnerAvailableRides}?lat=${lat}&lng=${lng}`);
    const ridesData = response.data?.rides ?? response.data;
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: ridesData,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Accept a ride */
export async function acceptRide(rideId: string): Promise<ApiResponse<RideModel>> {
  try {
    const response = await Api.postWithAuth(URLEndPoints.partnerAcceptRide(rideId), {});
    const rideData = response.data?.ride ?? response.data;
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: rideData ? parseRideModel(rideData) : undefined,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Update ride status (ARRIVED, STARTED, COMPLETED, CANCELLED) */
export async function updateRideStatus(params: {
  rideId: string;
  status: string;
  userOtp?: string;
  startingKm?: number;
  endingKm?: number;
}): Promise<ApiResponse<RideModel>> {
  try {
    const body: Record<string, any> = { status: params.status };
    if (params.userOtp) body.userOtp = params.userOtp;
    if (params.startingKm != null) body.startingKm = params.startingKm;
    if (params.endingKm != null) body.endingKm = params.endingKm;

    const response = await Api.patchWithAuth(URLEndPoints.partnerRideStatus(params.rideId), body);
    const rideData = response.data?.ride ?? response.data;
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: rideData ? parseRideModel(rideData) : undefined,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get partner rides */
export async function getRides(params?: {
  status?: string;
  startDate?: string;
  endDate?: string;
}): Promise<ApiResponse<RideModel[]>> {
  try {
    let url = URLEndPoints.partnerRides;
    const queryParts: string[] = [];
    if (params?.status) queryParts.push(`status=${params.status}`);
    if (params?.startDate) queryParts.push(`startDate=${params.startDate}`);
    if (params?.endDate) queryParts.push(`endDate=${params.endDate}`);
    if (queryParts.length) url += `?${queryParts.join('&')}`;

    const response = await Api.getWithAuth(url);
    let ridesData: any[] = [];
    if (response.data) {
      if (Array.isArray(response.data)) {
        ridesData = response.data;
      } else if (response.data.rides && Array.isArray(response.data.rides)) {
        ridesData = response.data.rides;
      } else if (typeof response.data === 'object' && !Array.isArray(response.data)) {
        // Handle case where data itself might be the object we want
        ridesData = response.data.rides ?? [];
      }
    }

    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: ridesData.map(parseRideModel),
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get partner ride by ID */
export async function getRideById(rideId: string): Promise<ApiResponse<RideModel>> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.partnerRideById(rideId));
    const rideData = response.data?.ride ?? response.data;
    console.log("rideData",response)
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: rideData ? parseRideModel(rideData) : undefined,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get earnings */
export async function getEarnings(): Promise<ApiResponse> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.partnerEarnings);
    const earningsData = response.data?.earnings ?? response.data;
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: earningsData,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Rate a ride/user */
export async function rateRide(rideId: string, rating: number, comment?: string): Promise<ApiResponse> {
  try {
    const body: Record<string, any> = { rating };
    if (comment) body.comment = comment;
    const response = await Api.postWithAuth(URLEndPoints.partnerRateRide(rideId), body);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get vehicle info */
export async function getVehicle(): Promise<ApiResponse> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.partnerVehicle);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get analytics */
export async function getAnalytics(): Promise<ApiResponse> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.partnerAnalytics);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get KYC & Bank Documents */
export async function getDocuments(): Promise<ApiResponse> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.partnerDocuments);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Upload Attachments (Documents / KYC) */
export async function uploadAttachment(fileType: string, fileUrl: string): Promise<ApiResponse> {
  try {
    const response = await Api.postWithAuth(URLEndPoints.partnerAttachments, { fileType, fileUrl });
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}
