/**
 * Places service for location autocomplete & geocoding
 * Converted from Flutter: lib/services/places_service.dart
 * Uses Google Places API (New) for autocomplete and Maps Geocoding API
 */

const API_KEY = 'AIzaSyDyggAptgeeSXvpMkRFCQrJxQ1s1q0-4Go';

export interface PlacePrediction {
  placeId: string;
  mainText: string;
  secondaryText: string;
  fullDescription: string;
  latitude?: number;
  longitude?: number;
}

export interface PlaceDetails {
  placeId: string;
  address: string;
  latitude: number;
  longitude: number;
}

export interface LocationResult {
  address: string;
  latitude: number;
  longitude: number;
}

let lastError: string | null = null;
export function getLastError(): string | null { return lastError; }

/** Autocomplete place predictions using Google Places API (New) */
export async function getPlacePredictions(params: {
  query: string;
  currentLat?: number;
  currentLng?: number;
}): Promise<PlacePrediction[]> {
  if (!params.query) return [];
  lastError = null;

  try {
    const url = 'https://places.googleapis.com/v1/places:autocomplete';
    const body: Record<string, any> = {
      input: params.query,
      includedRegionCodes: ['IN'],
    };

    if (params.currentLat != null && params.currentLng != null) {
      body.locationBias = {
        circle: {
          center: { latitude: params.currentLat, longitude: params.currentLng },
          radius: 50000.0,
        },
      };
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': API_KEY,
      },
      body: JSON.stringify(body),
    });

    if (response.ok) {
      const data = await response.json();
      if (data.suggestions) {
        return data.suggestions.map((item: any) => {
          const prediction = item.placePrediction;
          const structuredFormat = prediction?.structuredFormat ?? {};
          const textObj = prediction?.text ?? {};

          return {
            placeId: prediction?.placeId ?? prediction?.place ?? '',
            mainText: structuredFormat?.mainText?.text ?? '',
            secondaryText: structuredFormat?.secondaryText?.text ?? '',
            fullDescription: textObj?.text ?? '',
          };
        });
      }
    } else {
      lastError = `API Error: ${response.status}`;
    }
    return [];
  } catch (e: any) {
    lastError = `Connection error: ${e.message}`;
    return [];
  }
}

/** Get place details (coordinates) by placeId */
export async function getPlaceDetails(placeId: string): Promise<PlaceDetails | null> {
  if (!placeId) return null;

  try {
    const url = `https://places.googleapis.com/v1/places/${placeId}`;
    const response = await fetch(url, {
      headers: {
        'X-Goog-Api-Key': API_KEY,
        'X-Goog-FieldMask': 'id,displayName,location,formattedAddress',
      },
    });

    if (response.ok) {
      const data = await response.json();
      const location = data.location ?? {};
      return {
        placeId: data.id ?? placeId,
        address: data.formattedAddress ?? data.displayName?.text ?? '',
        latitude: Number(location.latitude ?? 0),
        longitude: Number(location.longitude ?? 0),
      };
    }
    return null;
  } catch {
    return null;
  }
}

/** Reverse geocode: coordinates → address */
export async function getAddressFromCoordinates(lat: number, lng: number): Promise<string | null> {
  try {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${API_KEY}`;
    const response = await fetch(url);

    if (response.ok) {
      const data = await response.json();
      if (data.status === 'OK' && data.results?.length > 0) {
        return formatShortAddress(data.results[0].formatted_address);
      }
    }
    return null;
  } catch {
    return null;
  }
}

/** Shorten a full address to 3 parts */
export function formatShortAddress(fullAddress: string): string {
  const parts = fullAddress.split(',').map((p: string) => p.trim());
  if (parts.length <= 2) return fullAddress;
  const meaningful = parts
    .filter((p: string) => !p.includes('India') && p.length > 2 && !/^\d{6}$/.test(p))
    .slice(0, 3);
  return meaningful.join(', ');
}
