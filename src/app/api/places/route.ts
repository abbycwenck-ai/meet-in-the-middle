import { NextRequest, NextResponse } from "next/server";
import { CATEGORY_TYPES } from "@/lib/maps";
import type { Place, PlaceCategory } from "@/lib/types";

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const lat = parseFloat(params.get("lat") ?? "");
  const lng = parseFloat(params.get("lng") ?? "");
  const category = (params.get("type") ?? "food") as PlaceCategory;
  const radius = parseInt(params.get("radius") ?? "5000");

  if (isNaN(lat) || isNaN(lng)) {
    return NextResponse.json({ error: "lat and lng required" }, { status: 400 });
  }

  const types = CATEGORY_TYPES[category] ?? ["restaurant"];

  const requestBody = {
    includedTypes: types,
    maxResultCount: 20,
    locationRestriction: {
      circle: {
        center: { latitude: lat, longitude: lng },
        radius: radius,
      },
    },
    rankPreference: "DISTANCE",
  };

  const res = await fetch(
    "https://places.googleapis.com/v1/places:searchNearby",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": process.env.GOOGLE_MAPS_API_KEY!,
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.photos,places.types",
      },
      body: JSON.stringify(requestBody),
    }
  );

  if (!res.ok) {
    const errorText = await res.text();
    console.error("Places API error:", errorText);
    return NextResponse.json({ error: "Places API failed" }, { status: 502 });
  }

  const data = await res.json();
  const rawPlaces = data.places ?? [];

  const places: Place[] = rawPlaces.map((p: Record<string, unknown>) => ({
    placeId: p.id,
    name: (p.displayName as { text?: string })?.text ?? "Unknown",
    address: p.formattedAddress ?? "",
    latLng: {
      lat: (p.location as { latitude: number; longitude: number }).latitude,
      lng: (p.location as { latitude: number; longitude: number }).longitude,
    },
    rating: p.rating,
    userRatingCount: p.userRatingCount,
    photoUri:
      (p.photos as Array<{ name: string }>)?.[0]?.name
        ? buildPhotoUri((p.photos as Array<{ name: string }>)[0].name)
        : undefined,
    distanceFromMidpoint: 0,
    types: (p.types as string[]) ?? [],
  }));

  return NextResponse.json({ places, category });
}

function buildPhotoUri(photoName: string): string {
  return `https://places.googleapis.com/v1/${photoName}/media?maxWidthPx=400&key=${process.env.GOOGLE_MAPS_API_KEY}`;
}
