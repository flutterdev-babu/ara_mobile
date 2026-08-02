/**
 * Places service for location autocomplete & geocoding
 * Converted from Flutter: lib/services/places_service.dart
 * Uses Google Places API (New) for autocomplete and Maps Geocoding API
 */

// Memory cache for storing prediction coordinates mapped to placeId
const predictionCache = new Map<string, { latitude: number; longitude: number; address: string }>();

// Helper to keep cache size bounded (e.g. max 500 entries)
function addToCache(placeId: string, data: { latitude: number; longitude: number; address: string }) {
  if (predictionCache.size >= 500) {
    const firstKey = predictionCache.keys().next().value;
    if (firstKey !== undefined) {
      predictionCache.delete(firstKey);
    }
  }
  predictionCache.set(placeId, data);
}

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

/** Autocomplete place predictions using Komoot Photon API */
export async function getPlacePredictions(params: {
  query: string;
  currentLat?: number;
  currentLng?: number;
}): Promise<PlacePrediction[]> {
  if (!params.query) return [];
  lastError = null;

  try {
    let url = `https://photon.komoot.io/api/?q=${encodeURIComponent(params.query)}&limit=15&lang=en`;
    
    if (
      params.currentLat != null && 
      params.currentLng != null && 
      !isNaN(params.currentLat) && 
      !isNaN(params.currentLng)
    ) {
      url += `&lat=${params.currentLat}&lon=${params.currentLng}`;
    }

    const response = await fetch(url);

    if (response.ok) {
      const data = await response.json();
      if (data.features) {
        return data.features.map((item: any) => {
          const props = item.properties || {};
          const coords = item.geometry?.coordinates ?? [];
          const lon = coords[0];
          const lat = coords[1];

          // Build primary / secondary text
          const mainText = props.name || '';
          
          const secParts: string[] = [];
          if (props.street) secParts.push(props.street);
          if (props.city || props.town || props.village) secParts.push(props.city || props.town || props.village);
          if (props.state) secParts.push(props.state);
          if (props.country) secParts.push(props.country);
          
          const secondaryText = secParts.join(', ');
          const fullDescription = mainText + (secondaryText ? `, ${secondaryText}` : '');
          
          // Use osm_id or generate a fallback placeId of "lat,lon"
          const placeId = props.osm_id ? String(props.osm_id) : `${lat},${lon}`;

          if (lat != null && lon != null && !isNaN(lat) && !isNaN(lon)) {
            addToCache(placeId, {
              latitude: Number(lat),
              longitude: Number(lon),
              address: fullDescription,
            });
          }

          return {
            placeId,
            mainText,
            secondaryText,
            fullDescription,
            latitude: lat != null && !isNaN(lat) ? Number(lat) : undefined,
            longitude: lon != null && !isNaN(lon) ? Number(lon) : undefined,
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

/** Get place details (coordinates) by placeId using memory cache or coordinate fallback */
export async function getPlaceDetails(placeId: string): Promise<PlaceDetails | null> {
  if (!placeId) return null;

  try {
    const cached = predictionCache.get(placeId);
    if (cached) {
      return {
        placeId,
        address: cached.address,
        latitude: cached.latitude,
        longitude: cached.longitude,
      };
    }

    // Fallback: If placeId is formatted as "lat,lng" or "lat,lon"
    if (placeId.includes(',')) {
      const parts = placeId.split(',');
      const lat = Number(parts[0]);
      const lng = Number(parts[1]);
      if (!isNaN(lat) && !isNaN(lng)) {
        return {
          placeId,
          address: 'Selected Location',
          latitude: lat,
          longitude: lng,
        };
      }
    }
    return null;
  } catch {
    return null;
  }
}

/** Reverse geocode: coordinates → address using Nominatim API */
export async function getAddressFromCoordinates(lat: number, lng: number): Promise<string | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=en`;
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'ARA-Rider-App/1.0.0 (contact@ara.com)',
      },
    });

    if (response.ok) {
      const data = await response.json();
      if (data.display_name) {
        return formatShortAddress(data.display_name);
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
