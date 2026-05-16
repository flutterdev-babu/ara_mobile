import * as Api from '../services/api';
import { URLEndPoints } from '../constants/urls';
import { ApiResponse } from '../types/api.types';

export interface RatingData {
  id: string;
  targetId: string;
  rating: number;
  review?: string;
  createdAt: string;
  reviewerId?: string;
}

export interface RatingsSummary {
  averageRating: number;
  totalRatings: number;
  reviews: RatingData[];
}

export interface PaginatedResult<T> {
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    limit: number;
  };
  data: T[];
}

/** Submit a new rating for a service or user */
export async function addRating(params: {
  targetId: string;
  rideId: string;
  rating: number;
  review?: string;
}): Promise<ApiResponse<RatingData>> {
  try {
    const response = await Api.postWithAuth(URLEndPoints.ratings, params);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get ratings and reviews associated with a specific user or service ID */
export async function getRatingsByTargetId(targetId: string, page: number = 1, limit: number = 10): Promise<ApiResponse<RatingsSummary> & { pagination?: any }> {
  try {
    const response = await Api.getWithAuth(`${URLEndPoints.ratingByTargetId(targetId)}?page=${page}&limit=${limit}`);
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
      pagination: response.pagination,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}

/** Get average rating for a user */
export async function getAverageRating(targetId: string): Promise<ApiResponse<{ averageRating: number; totalRatings: number }>> {
  try {
    const response = await Api.getWithAuth(URLEndPoints.averageRating(targetId));
    return {
      success: response.success ?? false,
      message: response.message ?? '',
      data: response.data,
    };
  } catch (e: any) {
    return { success: false, message: e.message ?? String(e) };
  }
}
