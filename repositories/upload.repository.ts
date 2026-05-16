import * as Api from '../services/api';
import { URLEndPoints } from '../constants/urls';
import { ApiResponse } from '../types/api.types';

/** Request a presigned URL for file upload */
export async function getPresignedUrl(params: {
  fileName: string;
  fileType: string;
  folder: 'profiles' | 'documents' | 'rides' | 'attachments';
  fileSize?: number;
}): Promise<ApiResponse<{ uploadUrl: string; fileUrl: string }>> {
  try {
    const response = await Api.postWithAuth(URLEndPoints.uploadPresignedUrl, params);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Upload a file directly to S3/R2 using a presigned URL */
export async function uploadToPresignedUrl(
  presignedUrl: string,
  fileUri: string,
  mimeType: string
): Promise<boolean> {
  try {
    // In React Native, we can use fetch with a blob or just PUT the uri if supported
    // For Expo, using fetch with a blob is usually safest
    const response = await fetch(fileUri);
    const blob = await response.blob();

    const uploadResponse = await fetch(presignedUrl, {
      method: 'PUT',
      body: blob,
      headers: {
        'Content-Type': mimeType,
      },
    });

    return uploadResponse.ok;
  } catch (e) {
    console.error('Error uploading to presigned URL:', e);
    return false;
  }
}
