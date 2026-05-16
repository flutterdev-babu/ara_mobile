/**
 * API response type definitions
 * Converted from Flutter: lib/models/api_response.dart
 */

import { UserModel, RiderModel, PartnerModel, parseUserModel, parseRiderModel, parsePartnerModel } from './user.types';

/** Generic API response wrapper */
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
}

/** Auth response containing token and user/rider/partner data */
export interface AuthResponse {
  token: string;
  user?: UserModel;
  rider?: RiderModel;
  partner?: PartnerModel;
  role: string;
}

export function parseAuthResponse(json: Record<string, any>, role: string): AuthResponse {
  return {
    token: json.token ?? '',
    user:
      role === 'USER' && json.user
        ? parseUserModel(json.user)
        : undefined,
    rider:
      role === 'RIDER' && json.user
        ? parseRiderModel(json.user)
        : undefined,
    partner:
      role === 'PARTNER' && (json.partner ?? json.user)
        ? parsePartnerModel(json.partner ?? json.user)
        : undefined,
    role,
  };
}

/** OTP send response */
export interface OtpResponse {
  message?: string;
  requestId?: string;
}

/** Fare estimation result */
export interface FareEstimate {
  totalFare: number;
  distanceKm: number;
  baseFare?: number;
  perKmPrice?: number;
}

/** User role type */
export type UserRole = 'USER' | 'RIDER' | 'PARTNER';
