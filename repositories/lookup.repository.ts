import * as Api from '../services/api';
import { URLEndPoints } from '../constants/urls';
import { ApiResponse } from '../types/api.types';

/** Get all active city codes */
export async function getCityCodes(): Promise<ApiResponse<any[]>> {
  try {
    const response = await Api.get(URLEndPoints.cityCodes);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get all vehicle types */
export async function getVehicleTypes(): Promise<ApiResponse<any[]>> {
  try {
    const response = await Api.get(URLEndPoints.vehicleTypes);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Lookup partners for a specific vendor */
export async function lookupPartners(vendorId: string): Promise<ApiResponse<any[]>> {
  try {
    const response = await Api.get(`${URLEndPoints.lookupPartners}?vendorId=${vendorId}`);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}
