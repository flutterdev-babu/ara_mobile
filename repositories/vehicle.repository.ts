import * as Api from '../services/api';
import { URLEndPoints } from '../constants/urls';
import { ApiResponse } from '../types/api.types';

export interface VehicleData {
  id: string;
  make: string;
  model: string;
  year: number;
  licensePlate: string;
  color: string;
  status: string;
}

/** Register a new vehicle (Vendor module) */
export async function addVehicle(params: {
  make: string;
  model: string;
  year: number;
  licensePlate: string;
  color: string;
}): Promise<ApiResponse<VehicleData>> {
  try {
    const response = await Api.postWithAuth(URLEndPoints.vendorVehicles, params);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Fetch a list of all vehicles registered to the vendor */
export async function getVehicles(): Promise<ApiResponse<VehicleData[]>> {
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

/** Update details of a specific vehicle */
export async function updateVehicle(id: string, params: {
  color?: string;
  status?: string;
  [key: string]: any;
}): Promise<ApiResponse<VehicleData>> {
  try {
    const response = await Api.putWithAuth(URLEndPoints.vendorVehicleById(id), params);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Remove a vehicle from the system */
export async function deleteVehicle(id: string): Promise<ApiResponse> {
  try {
    const response = await Api.deleteWithAuth(URLEndPoints.vendorVehicleById(id));
    return {
      success: response.success ?? false,
      message: response.message ?? '',
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}
