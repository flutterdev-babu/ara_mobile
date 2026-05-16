/**
 * Type definitions for User, Rider, and Partner models
 * Converted from Flutter: lib/models/user_model.dart, rider_model.dart, partner_model.dart
 */

// ============ USER MODEL ============

export interface UserModel {
  id: string;
  name: string;
  phone: string;
  email?: string;
  profileImage?: string;
  uniqueOtp?: string;
  createdAt?: string;
  updatedAt?: string;
}

export function parseUserModel(json: Record<string, any>): UserModel {
  return {
    id: json.id ?? json._id ?? '',
    name: json.name ?? '',
    phone: json.phone ?? '',
    email: json.email ?? undefined,
    profileImage: json.profileImage ?? undefined,
    uniqueOtp: json.uniqueOtp ?? undefined,
    createdAt: json.createdAt ?? undefined,
    updatedAt: json.updatedAt ?? undefined,
  };
}

// ============ RIDER MODEL ============

export interface RiderModel {
  id: string;
  name: string;
  phone: string;
  email?: string;
  aadharNumber?: string;
  licenseNumber?: string;
  licenseImage?: string;
  profileImage?: string;
  vehicleNumber?: string;
  vehicleModel?: string;
  isOnline: boolean;
  currentLat?: number;
  currentLng?: number;
  rating: number;
  totalEarnings: number;
  createdAt?: string;
  updatedAt?: string;
}

export function parseRiderModel(json: Record<string, any>): RiderModel {
  return {
    id: json.id ?? json._id ?? '',
    name: json.name ?? '',
    phone: json.phone ?? '',
    email: json.email ?? undefined,
    aadharNumber: json.aadharNumber ?? undefined,
    licenseNumber: json.licenseNumber ?? undefined,
    licenseImage: json.licenseImage ?? undefined,
    profileImage: json.profileImage ?? undefined,
    vehicleNumber: json.vehicleNumber ?? undefined,
    vehicleModel: json.vehicleModel ?? undefined,
    isOnline: json.isOnline ?? false,
    currentLat: json.currentLat != null ? Number(json.currentLat) : undefined,
    currentLng: json.currentLng != null ? Number(json.currentLng) : undefined,
    rating: Number(json.rating ?? 5.0),
    totalEarnings: Number(json.totalEarnings ?? 0.0),
    createdAt: json.createdAt ?? undefined,
    updatedAt: json.updatedAt ?? undefined,
  };
}

// ============ PARTNER MODEL ============

export interface PartnerVehicleInfo {
  id: string;
  registrationNumber?: string;
  vehicleModel?: string;
}

export interface PartnerModel {
  id: string;
  customId?: string;
  firstName: string;
  lastName: string;
  name: string;
  phone: string;
  email?: string;
  profileImage?: string;
  gender?: string;
  dateOfBirth?: string;
  localAddress?: string;
  permanentAddress?: string;
  licenseNumber?: string;
  licenseImage?: string;
  status: string;
  verificationStatus: string;
  isOnline: boolean;
  rating: number;
  onboardingStep?: number;
  currentLat?: number;
  currentLng?: number;
  vehicleId?: string;
  totalEarnings: number;
  accountHolderName?: string;
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
  vehicle?: PartnerVehicleInfo;
  createdAt?: string;
  updatedAt?: string;
}

export function parsePartnerModel(json: Record<string, any>): PartnerModel {
  return {
    id: json.id ?? json._id ?? '',
    customId: json.customId ?? undefined,
    firstName: json.firstName ?? '',
    lastName: json.lastName ?? '',
    name: json.name ?? `${json.firstName ?? ''} ${json.lastName ?? ''}`.trim(),
    phone: json.phone ?? '',
    email: json.email ?? undefined,
    profileImage: json.profileImage ?? undefined,
    gender: json.gender ?? undefined,
    dateOfBirth: json.dateOfBirth ?? undefined,
    localAddress: json.localAddress ?? undefined,
    permanentAddress: json.permanentAddress ?? undefined,
    licenseNumber: json.licenseNumber ?? undefined,
    licenseImage: json.licenseImage ?? undefined,
    status: json.status ?? 'ACTIVE',
    verificationStatus: json.verificationStatus ?? 'UNVERIFIED',
    isOnline: json.isOnline ?? false,
    rating: Number(json.rating ?? 5.0),
    onboardingStep: json.onboardingStep != null ? Number(json.onboardingStep) : undefined,
    currentLat: json.currentLat != null ? Number(json.currentLat) : undefined,
    currentLng: json.currentLng != null ? Number(json.currentLng) : undefined,
    vehicleId: json.vehicleId ?? undefined,
    totalEarnings: Number(json.totalEarnings ?? 0.0),
    accountHolderName: json.accountHolderName ?? undefined,
    bankName: json.bankName ?? undefined,
    accountNumber: json.accountNumber ?? undefined,
    ifscCode: json.ifscCode ?? undefined,
    vehicle: json.vehicle
      ? {
          id: json.vehicle.id ?? json.vehicle._id ?? '',
          registrationNumber: json.vehicle.registrationNumber ?? undefined,
          vehicleModel: json.vehicle.vehicleModel ?? undefined,
        }
      : undefined,
    createdAt: json.createdAt ?? undefined,
    updatedAt: json.updatedAt ?? undefined,
  };
}
