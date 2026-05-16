import * as Api from '../services/api';
import * as Storage from '../services/storage';
import { URLEndPoints } from '../constants/urls';
import { ApiResponse } from '../types/api.types';

export interface ProfileData {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  profileImage?: string;
  [key: string]: any;
}

/** Get the correct profile URL based on the logged-in role */
async function getProfileUrl(): Promise<string> {
  const role = await Storage.getUserRole();
  if (role === 'PARTNER') {
    return URLEndPoints.partnerProfile;
  }
  return URLEndPoints.userProfile;
}

/** Fetch logged-in user profile details */
export async function getProfile(): Promise<ApiResponse<ProfileData>> {
  try {
    const url = await getProfileUrl();
    const response = await Api.getWithAuth(url);
    
    return {
      success: response.success,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Update user profile information */
export async function updateProfile(params: {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
}): Promise<ApiResponse<ProfileData>> {
  try {
    const url = await getProfileUrl();
    const response = await Api.patchWithAuth(url, params); // Use PATCH for partial updates
    return {
      success: response.success,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Upload a profile picture */
export async function uploadProfileImage(imageUri: string, mimeType: string, fileName: string): Promise<ApiResponse<{ profileImage: string }>> {
  try {
    const role = await Storage.getUserRole();
    const url = role === 'PARTNER' ? URLEndPoints.partnerUploadImage : URLEndPoints.userUploadImage;

    const formData = new FormData();
    formData.append('image', {
      uri: imageUri,
      name: fileName,
      type: mimeType,
    } as any);

    const response = await Api.postMultipartWithAuth(url, formData);

    return {
      success: response.success,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}
