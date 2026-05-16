/**
 * Vendor Repository
 * Handles actions for Admin / Business Owners
 */
import * as Api from '../services/api';
import { URLEndPoints } from '../constants/urls';
import { ApiResponse } from '../types/api.types';

/** Get Vendor Dashboard Stats */
export async function getVendorDashboard(): Promise<ApiResponse> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.vendorDashboard);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get Vendor Profile */
export async function getVendorProfile(): Promise<ApiResponse> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.vendorProfile);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Update Vendor Profile */
export async function updateVendorProfile(body: Record<string, any>): Promise<ApiResponse> {
  try {
    const response = await Api.patchWithAuth(URLEndPoints.vendorProfile, body);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get Vendor Vehicles */
export async function getVendorVehicles(): Promise<ApiResponse> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.vendorVehicles);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Create Vendor Vehicle */
export async function createVendorVehicle(body: Record<string, any>): Promise<ApiResponse> {
  try {
    const response = await Api.postWithAuth(URLEndPoints.vendorVehicles, body);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get Vendor Linked Partners */
export async function getVendorPartners(): Promise<ApiResponse> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.vendorPartners);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get Vendor Rides */
export async function getVendorRides(status?: string): Promise<ApiResponse> {
  try {
    let url = URLEndPoints.vendorRides;
    if (status) url += `?status=${status}`;
    const response = await Api.getWithAuth(url);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Assign a ride to a specific rider (Partner) */
export async function assignRideToPartner(rideId: string, partnerId: string): Promise<ApiResponse> {
  try {
    const response = await Api.postWithAuth(URLEndPoints.vendorRideById(rideId), { partnerId, action: 'assign' });
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get Vendor Earnings */
export async function getVendorEarnings(period: 'daily' | 'weekly' | 'monthly' = 'daily'): Promise<ApiResponse> {
  try {
    const response = await Api.getWithAuth(`${URLEndPoints.vendorEarnings}?period=${period}`);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get Vendor Analytics */
export async function getVendorAnalytics(): Promise<ApiResponse> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.vendorAnalytics);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}
