import type { LatLng, PlaceCategory } from "./types";

export function geographicMidpoint(a: LatLng, b: LatLng): LatLng {
  return {
    lat: (a.lat + b.lat) / 2,
    lng: (a.lng + b.lng) / 2,
  };
}

export function interpolatePoint(a: LatLng, b: LatLng, fraction: number): LatLng {
  return {
    lat: a.lat + (b.lat - a.lat) * fraction,
    lng: a.lng + (b.lng - a.lng) * fraction,
  };
}

export function haversineDistance(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinDLng * sinDLng;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export const CATEGORY_TYPES: Record<PlaceCategory, string[]> = {
  food: ["restaurant"],
  coffee: ["cafe"],
  parks: ["park"],
  bars: ["bar"],
  activities: ["tourist_attraction", "bowling_alley", "movie_theater", "amusement_park"],
};

export function encodeResultsUrl(params: {
  addrA: string;
  addrB: string;
  latA: number;
  lngA: number;
  latB: number;
  lngB: number;
  mode: string;
  category: string;
}): string {
  const p = new URLSearchParams({
    addrA: params.addrA,
    addrB: params.addrB,
    latA: params.latA.toFixed(7),
    lngA: params.lngA.toFixed(7),
    latB: params.latB.toFixed(7),
    lngB: params.lngB.toFixed(7),
    mode: params.mode,
    category: params.category,
  });
  return `/results?${p.toString()}`;
}
