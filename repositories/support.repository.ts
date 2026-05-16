import * as Api from '../services/api';
import * as Storage from '../services/storage';
import { URLEndPoints } from '../constants/urls';
import { ApiResponse } from '../types/api.types';

/** Get the correct support URL based on the logged-in role */
async function getSupportUrl(): Promise<string> {
  const role = await Storage.getUserRole();
  if (role === 'PARTNER') return URLEndPoints.partnerSupportTickets;
  return URLEndPoints.userSupportTickets;
}

/** Create a support ticket */
export async function createSupportTicket(params: {
  category: string;
  subject: string;
  description: string;
  rideId?: string;
}): Promise<ApiResponse> {
  try {
    const url = await getSupportUrl();
    const response = await Api.postWithAuth(url, params);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get all support tickets */
export async function getSupportTickets(): Promise<ApiResponse> {
  try {
    const url = await getSupportUrl();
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

/** Get messages for a specific ticket */
export async function getTicketMessages(ticketId: string): Promise<ApiResponse> {
  try {
    const role = await Storage.getUserRole();
    const url = role === 'PARTNER' 
      ? URLEndPoints.partnerTicketMessages(ticketId)
      : URLEndPoints.userTicketMessages(ticketId);
      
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

/** Send a message in a ticket */
export async function sendMessage(ticketId: string, message: string): Promise<ApiResponse> {
  try {
    const role = await Storage.getUserRole();
    const url = role === 'PARTNER' 
      ? URLEndPoints.partnerTicketMessages(ticketId)
      : URLEndPoints.userTicketMessages(ticketId);
      
    const response = await Api.postWithAuth(url, { message });
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}
