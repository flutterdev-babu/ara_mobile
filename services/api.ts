/**
 * HTTP API client
 * Converted from Flutter: lib/apihelper/api_base_helper.dart
 */

import * as Storage from './storage';

const TIMEOUT_MS = 45000;

/** Custom API error */
export class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Process HTTP response */
async function handleResponse(response: Response): Promise<any> {
  const statusCode = response.status;
  
  let responseJson: any;
  const text = await response.text();
  try {
    responseJson = JSON.parse(text);
  } catch {
    console.warn(`⚠️ Non-JSON response (${statusCode}) from ${response.url}`);
    return {
      success: false,
      message: `Server returned non-JSON response (status ${statusCode}).`,
      data: null,
    };
  }

  // Ensure standard response format
  const result = {
    success: responseJson.success ?? (statusCode >= 200 && statusCode < 300),
    message: responseJson.message ?? (statusCode >= 400 ? `Error ${statusCode}` : ''),
    data: responseJson.data ?? (responseJson.success !== undefined ? null : responseJson),
  };

  if (!result.success) {
    console.warn(`📡 API Error [${statusCode}] ${response.url}: ${result.message}`);
  }

  return result;
}

/** Fetch with timeout */
async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs: number = TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } catch (error: any) {
    if (error.name === 'AbortError') {
      throw new ApiError('Request timed out. Please check your connection.');
    }
    throw new ApiError(`Network error: ${error.message ?? 'Check your connection'}`);
  } finally {
    clearTimeout(timeoutId);
  }
}

// Default headers
const defaultHeaders: Record<string, string> = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
};

/** Get headers with Bearer token */
async function getAuthHeaders(): Promise<Record<string, string>> {
  const token = await Storage.getAuthToken();
  // Safe token logging for debugging without exposing full secret
  if (token) {
    const preview = `${token.substring(0, 6)}...${token.substring(token.length - 4)}`;
    console.log(`🔑 Auth Header Prepared (Token: ${preview})`);
  }

  return {
    ...defaultHeaders,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// ============ NON-AUTHENTICATED METHODS ============

export async function get(url: string): Promise<any> {
  const response = await fetchWithTimeout(url, {
    method: 'GET',
    headers: defaultHeaders,
  });
  return handleResponse(response);
}

export async function post(url: string, body: any, headers?: Record<string, string>): Promise<any> {
  console.log(`POST--------------${url}`);
  console.log(`Body--------------${JSON.stringify(body)}`);

  const response = await fetchWithTimeout(url, {
    method: 'POST',
    headers: headers ?? defaultHeaders,
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  return handleResponse(response);
}

export async function put(url: string, body: any): Promise<any> {
  const response = await fetchWithTimeout(url, {
    method: 'PUT',
    headers: defaultHeaders,
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  return handleResponse(response);
}

export async function del(url: string): Promise<any> {
  const response = await fetchWithTimeout(url, {
    method: 'DELETE',
    headers: defaultHeaders,
  });
  return handleResponse(response);
}

// ============ AUTHENTICATED METHODS ============

export async function getWithAuth(url: string): Promise<any> {
  console.log(`GET AUTH--------------${url}`);
  const headers = await getAuthHeaders();
  const response = await fetchWithTimeout(url, {
    method: 'GET',
    headers,
  });
  return handleResponse(response);
}

export async function postWithAuth(url: string, body: any): Promise<any> {
  console.log(`POST AUTH--------------${url}`);
  console.log(`Body--------------${JSON.stringify(body)}`);
  const headers = await getAuthHeaders();
  const response = await fetchWithTimeout(url, {
    method: 'POST',
    headers,
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  return handleResponse(response);
}

export async function putWithAuth(url: string, body: any): Promise<any> {
  console.log(`PUT AUTH--------------${url}`);
  const headers = await getAuthHeaders();
  const response = await fetchWithTimeout(url, {
    method: 'PUT',
    headers,
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  return handleResponse(response);
}

export async function patchWithAuth(url: string, body: any): Promise<any> {
  console.log(`PATCH AUTH--------------${url}`);
  const headers = await getAuthHeaders();
  const response = await fetchWithTimeout(url, {
    method: 'PATCH',
    headers,
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  return handleResponse(response);
}

export async function deleteWithAuth(url: string): Promise<any> {
  console.log(`DELETE AUTH--------------${url}`);
  const headers = await getAuthHeaders();
  const response = await fetchWithTimeout(url, {
    method: 'DELETE',
    headers,
  });
  return handleResponse(response);
}

/** POST with multipart/form-data (for uploads) */
export async function postMultipartWithAuth(url: string, formData: FormData): Promise<any> {
  console.log(`POST MULTIPART AUTH--------------${url}`);
  const token = await Storage.getAuthToken();
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const response = await fetchWithTimeout(url, {
    method: 'POST',
    headers, // Fetch will automatically set Content-Type to multipart/form-data with boundary
    body: formData,
  });
  return handleResponse(response);
}
