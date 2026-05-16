/**
 * Type definitions for Ride model
 * Converted from Flutter: lib/models/ride_model.dart
 */

import { UserModel, RiderModel, parseUserModel, parseRiderModel } from './user.types';

// ============ RIDE STATUS ============

export enum RideStatus {
  PENDING = 'PENDING',
  SCHEDULED = 'SCHEDULED',
  ACCEPTED = 'ACCEPTED',
  ARRIVED = 'ARRIVED',
  STARTED = 'STARTED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export function rideStatusFromString(status: string): RideStatus {
  const upper = (status ?? 'PENDING').toUpperCase();
  switch (upper) {
    case 'PENDING':
    case 'UPCOMING':
    case 'WAITING_FOR_PARTNER':
    case 'WAITING':
      return RideStatus.PENDING;
    case 'SCHEDULED':
      return RideStatus.SCHEDULED;
    case 'ACCEPTED':
    case 'ASSIGNED':
      return RideStatus.ACCEPTED;
    case 'ARRIVED':
      return RideStatus.ARRIVED;
    case 'STARTED':
    case 'ONGOING':
      return RideStatus.STARTED;
    case 'COMPLETED':
      return RideStatus.COMPLETED;
    case 'CANCELLED':
      return RideStatus.CANCELLED;
    default:
      return RideStatus.PENDING;
  }
}

export function rideStatusToApiString(status: RideStatus): string {
  if (status === RideStatus.STARTED) return 'ONGOING';
  return status;
}

export function rideStatusDisplayName(status: RideStatus): string {
  switch (status) {
    case RideStatus.PENDING:
      return 'Pending';
    case RideStatus.SCHEDULED:
      return 'Scheduled';
    case RideStatus.ACCEPTED:
      return 'Accepted';
    case RideStatus.ARRIVED:
      return 'Driver Arrived';
    case RideStatus.STARTED:
      return 'In Progress';
    case RideStatus.COMPLETED:
      return 'Completed';
    case RideStatus.CANCELLED:
      return 'Cancelled';
  }
}

// ============ VEHICLE TYPE MODEL ============

export interface VehicleTypeModel {
  id: string;
  name: string;
  baseFare?: number;
  perKmPrice?: number;
  icon?: string;
  capacity?: number;
  isActive?: boolean;
}

export function parseVehicleTypeModel(json: Record<string, any>): VehicleTypeModel {
  return {
    id: json.id ?? json._id ?? '',
    name: json.name ?? '',
    baseFare: json.baseFare != null ? Number(json.baseFare) : undefined,
    perKmPrice: json.perKmPrice != null ? Number(json.perKmPrice) : undefined,
    icon: json.icon ?? undefined,
    capacity: json.capacity != null ? Number(json.capacity) : undefined,
    isActive: json.isActive ?? true,
  };
}

// ============ RIDE MODEL ============

export interface RideModel {
  id: string;
  userId?: string;
  riderId?: string;
  vehicleTypeId?: string;
  status: RideStatus;
  pickupLat: number;
  pickupLng: number;
  pickupAddress: string;
  dropLat: number;
  dropLng: number;
  dropAddress: string;
  distanceKm: number;
  baseFare?: number;
  perKmPrice?: number;
  totalFare?: number;
  riderEarnings?: number;
  commission?: number;
  userOtp?: string;
  startTime?: string;
  endTime?: string;
  acceptedAt?: string;
  arrivedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  vehicleType?: VehicleTypeModel;
  user?: UserModel;
  rider?: RiderModel;
  partner?: RiderModel; // Alias for rider
  vehicle?: {
    registrationNumber?: string;
    vehicleModel?: string;
  };
  distanceFromRider?: number;
  isManualBooking: boolean;
  scheduledDateTime?: string;
  assignedByAdminId?: string;
  bookingNotes?: string;
  paymentStatus?: string;
  rating?: number;
  comment?: string;
}

export function parseRideModel(json: Record<string, any>): RideModel {
  return {
    id: json.id ?? json._id ?? '',
    userId: json.userId ?? undefined,
    riderId: json.riderId ?? undefined,
    vehicleTypeId: json.vehicleTypeId ?? undefined,
    status: rideStatusFromString(json.status ?? 'PENDING'),
    pickupLat: Number(json.pickupLat ?? 0),
    pickupLng: Number(json.pickupLng ?? 0),
    pickupAddress: json.pickupAddress ?? '',
    dropLat: Number(json.dropLat ?? 0),
    dropLng: Number(json.dropLng ?? 0),
    dropAddress: json.dropAddress ?? '',
    distanceKm: Number(json.distanceKm ?? 0),
    baseFare: json.baseFare != null ? Number(json.baseFare) : undefined,
    perKmPrice: json.perKmPrice != null ? Number(json.perKmPrice) : undefined,
    totalFare: json.totalFare != null ? Number(json.totalFare) : undefined,
    riderEarnings: json.riderEarnings != null ? Number(json.riderEarnings) : undefined,
    commission: json.commission != null ? Number(json.commission) : undefined,
    userOtp: json.userOtp ?? undefined,
    startTime: json.startTime ?? undefined,
    endTime: json.endTime ?? undefined,
    acceptedAt: json.acceptedAt ?? undefined,
    arrivedAt: json.arrivedAt ?? undefined,
    createdAt: json.createdAt ?? undefined,
    updatedAt: json.updatedAt ?? undefined,
    vehicleType: json.vehicleType ? parseVehicleTypeModel(json.vehicleType) : undefined,
    user: json.user ? parseUserModel(json.user) : undefined,
    rider: json.rider ? parseRiderModel(json.rider) : undefined,
    partner: json.rider ? parseRiderModel(json.rider) : undefined,
    vehicle: json.rider ? {
      registrationNumber: json.rider.vehicleNumber,
      vehicleModel: json.rider.vehicleModel,
    } : undefined,
    distanceFromRider: json.distanceFromRider != null ? Number(json.distanceFromRider) : undefined,
    isManualBooking: json.isManualBooking ?? false,
    scheduledDateTime: json.scheduledDateTime ?? undefined,
    assignedByAdminId: json.assignedByAdminId ?? undefined,
    bookingNotes: json.bookingNotes ?? undefined,
    paymentStatus: json.paymentStatus ?? undefined,
    rating: json.rating != null ? Number(json.rating) : undefined,
    comment: json.comment ?? undefined,
  };
}

/** Check if ride is active (not completed or cancelled) */
export function isRideActive(ride: RideModel): boolean {
  return ride.status !== RideStatus.COMPLETED && ride.status !== RideStatus.CANCELLED;
}

/** Get formatted fare string */
export function rideFareString(ride: RideModel): string {
  return ride.riderEarnings != null ? `₹${Math.floor(ride.riderEarnings)}` : 'TBD';
}

/** Get formatted distance string */
export function rideDistanceString(ride: RideModel): string {
  return `${ride.distanceKm.toFixed(1)} km`;
}
