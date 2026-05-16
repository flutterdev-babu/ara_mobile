/**
 * In-memory cache service
 * Converted from Flutter: lib/services/cache_service.dart
 */

class CacheService {
  private static instance: CacheService;
  private cache: Map<string, any> = new Map();

  // Cache keys
  static readonly KEY_USER_PROFILE = 'user_profile';
  static readonly KEY_RIDER_PROFILE = 'rider_profile';
  static readonly KEY_VEHICLE_TYPES = 'vehicle_types';
  static readonly KEY_USER_RIDES = 'user_rides';
  static readonly KEY_RIDER_RIDES = 'rider_rides';
  static readonly KEY_PARTNER_DASHBOARD = 'partner_dashboard';
  static readonly KEY_PARTNER_EARNINGS = 'partner_earnings';
  static readonly KEY_PARTNER_VEHICLE = 'partner_vehicle';
  static readonly KEY_PARTNER_ANALYTICS = 'partner_analytics';
  static readonly KEY_USER_RIDE_SUMMARY = 'user_ride_summary';
  static readonly KEY_USER_ACTIVE_RIDE = 'user_active_ride';
  static readonly KEY_USER_SPEND_SUMMARY = 'user_spend_summary';

  private constructor() {}

  static getInstance(): CacheService {
    if (!CacheService.instance) {
      CacheService.instance = new CacheService();
    }
    return CacheService.instance;
  }

  /** Get cached data by key */
  get<T>(key: string): T | undefined {
    return this.cache.get(key) as T | undefined;
  }

  /** Store data in cache */
  set<T>(key: string, data: T): void {
    this.cache.set(key, data);
  }

  /** Check if cache exists for key */
  hasCache(key: string): boolean {
    return this.cache.has(key) && this.cache.get(key) != null;
  }

  /** Invalidate specific cache entry */
  invalidate(key: string): void {
    this.cache.delete(key);
  }

  /** Invalidate multiple cache entries */
  invalidateMany(keys: string[]): void {
    keys.forEach((key) => this.cache.delete(key));
  }

  /** Clear all cached data (e.g., on logout) */
  invalidateAll(): void {
    this.cache.clear();
  }
}

export default CacheService;
