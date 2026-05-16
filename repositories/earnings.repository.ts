/**
 * Earnings Repository
 * Handles fetching driver/system earnings data
 */
import { URLEndPoints } from '../constants/urls';
import { ApiResponse } from '../types/api.types';
import * as Api from '../services/api';

export interface EarningsSummary {
  todayEarnings: number;
  weekEarnings: number;
  walletBalance: number;
  currency: string;
  [key: string]: any;
}

export interface EarningTransaction {
  id: string;
  amount: number;
  type: string;
  description: string;
  createdAt: string;
  [key: string]: any;
}

/** Get a high-level summary of earning balance */
export async function getEarningsSummary(): Promise<ApiResponse<EarningsSummary>> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.earningsSummary);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get paginated history of earning transactions */
export async function getEarningsHistory(
  page: number = 1,
  limit: number = 20,
  startDate?: string,
  endDate?: string,
  type?: string
): Promise<ApiResponse<EarningTransaction[]> & { pagination?: any }> {
  try {
    let query = `?page=${page}&limit=${limit}`;
    if (startDate) query += `&startDate=${startDate}`;
    if (endDate) query += `&endDate=${endDate}`;
    if (type) query += `&type=${type}`;

    const response = await Api.getWithAuth(`${URLEndPoints.earningsHistory}${query}`);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
      pagination: response.pagination,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e), data: [] };
  }
}

/** Get Partner Earnings (Vendor) */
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

/** Get Rider Earnings */
export async function getRiderEarnings(): Promise<ApiResponse> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.partnerEarnings);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}
