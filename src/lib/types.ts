export interface LatLng {
  lat: number;
  lng: number;
}

export type MidpointMode = "geo" | "drive";

export type PlaceCategory = "food" | "coffee" | "parks" | "bars" | "activities";

export interface AddressLocation {
  address: string;
  latLng: LatLng;
}

export interface MidpointResult {
  midpoint: LatLng;
  mode: MidpointMode;
  driveTimeA?: number;
  driveTimeB?: number;
  fallback?: boolean;
}

export interface Place {
  placeId: string;
  name: string;
  address: string;
  latLng: LatLng;
  rating?: number;
  userRatingCount?: number;
  photoUri?: string;
  distanceFromMidpoint: number;
  types: string[];
}

export interface ResultsParams {
  addrA: string;
  addrB: string;
  latA: string;
  lngA: string;
  latB: string;
  lngB: string;
  mode: MidpointMode;
  category: PlaceCategory;
}
