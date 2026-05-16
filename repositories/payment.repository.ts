import * as Api from '../services/api';
import { URLEndPoints } from '../constants/urls';
import { ApiResponse } from '../types/api.types';

/** Initiate a Razorpay payment */
export async function initiatePayment(params: {
  amount: number;
  currency?: string;
  receipt?: string;
  rideId?: string;
  type: 'RIDE_PAYMENT' | 'WALLET_RECHARGE';
}): Promise<ApiResponse> {
  try {
    const response = await Api.postWithAuth(URLEndPoints.paymentInitiate, params);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Verify a Razorpay payment signature */
export async function verifyPayment(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): Promise<ApiResponse> {
  try {
    const response = await Api.postWithAuth(URLEndPoints.paymentVerify, params);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get payment history */
export async function getPaymentHistory(): Promise<ApiResponse> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.paymentTransactions);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get specific payment details */
export async function getPaymentDetails(id: string): Promise<ApiResponse> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.paymentTransactionById(id));
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}
