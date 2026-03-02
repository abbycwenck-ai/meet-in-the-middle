"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, Suspense } from "react";
import dynamic from "next/dynamic";
import CategoryFilter from "@/components/CategoryFilter";
import PlaceCard from "@/components/PlaceCard";
import { haversineDistance } from "@/lib/maps";
import type { LatLng, MidpointMode, Place, PlaceCategory } from "@/lib/types";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

function ResultsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const latA = parseFloat(searchParams.get("latA") ?? "");
  const lngA = parseFloat(searchParams.get("lngA") ?? "");
  const latB = parseFloat(searchParams.get("latB") ?? "");
  const lngB = parseFloat(searchParams.get("lngB") ?? "");
  const addrA = searchParams.get("addrA") ?? "";
  const addrB = searchParams.get("addrB") ?? "";
  const initialMode = (searchParams.get("mode") ?? "geo") as MidpointMode;
  const initialCategory = (searchParams.get("category") ?? "food") as PlaceCategory;

  const locationA: LatLng = { lat: latA, lng: lngA };
  const locationB: LatLng = { lat: latB, lng: lngB };

  const [midpoint, setMidpoint] = useState<LatLng | null>(null);
  const [mode, setMode] = useState<MidpointMode>(initialMode);
  const [category, setCategory] = useState<PlaceCategory>(initialCategory);
  const [places, setPlaces] = useState<Place[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [midpointLoading, setMidpointLoading] = useState(true);
  const [placesLoading, setPlacesLoading] = useState(false);
  const [driveTimeA, setDriveTimeA] = useState<number | null>(null);
  const [driveTimeB, setDriveTimeB] = useState<number | null>(null);
  const [view, setView] = useState<"map" | "list">("map");

  // Fetch midpoint when mode changes
  useEffect(() => {
    if (isNaN(latA) || isNaN(latB)) return;
    setMidpointLoading(true);
    fetch(`/api/midpoint?a=${latA},${lngA}&b=${latB},${lngB}&mode=${mode}`)
      .then((r) => r.json())
      .then((data) => {
        setMidpoint(data.midpoint);
        if (data.driveTimeA) setDriveTimeA(data.driveTimeA);
        if (data.driveTimeB) setDriveTimeB(data.driveTimeB);
      })
      .catch(console.error)
      .finally(() => setMidpointLoading(false));
  }, [mode, latA, lngA, latB, lngB]);

  // Fetch places when midpoint or category changes
  useEffect(() => {
    if (!midpoint) return;
    setPlacesLoading(true);
    setSelectedPlace(null);
    fetch(`/api/places?lat=${midpoint.lat}&lng=${midpoint.lng}&type=${category}`)
      .then((r) => r.json())
      .then((data) => {
        const enriched: Place[] = (data.places ?? []).map((p: Place) => ({
          ...p,
          distanceFromMidpoint: haversineDistance(midpoint, p.latLng),
        }));
        enriched.sort((a, b) => a.distanceFromMidpoint - b.distanceFromMidpoint);
        setPlaces(enriched);
      })
      .catch(console.error)
      .finally(() => setPlacesLoading(false));
  }, [midpoint, category]);

  // Sync URL params (shareable URL)
  useEffect(() => {
    const p = new URLSearchParams(searchParams.toString());
    p.set("mode", mode);
    p.set("category", category);
    router.replace(`/results?${p.toString()}`, { scroll: false });
  }, [mode, category]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCategoryChange = useCallback((cat: PlaceCategory) => {
    setCategory(cat);
  }, []);

  const handleModeChange = useCallback((newMode: MidpointMode) => {
    setMode(newMode);
  }, []);

  if (isNaN(latA) || isNaN(latB)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-500 mb-3">Invalid link — coordinates missing.</p>
          <a href="/" className="text-emerald-500 underline font-medium">
            Start over
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[100dvh] bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 z-10 flex-shrink-0">
        <a
          href="/"
          className="text-gray-400 hover:text-gray-600 flex-shrink-0"
          aria-label="Back"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </a>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-400 truncate font-medium">{addrA}</p>
          <p className="text-xs text-gray-400 truncate">↕ {addrB}</p>
        </div>
        {mode === "drive" && driveTimeA && driveTimeB && (
          <div className="text-xs text-right flex-shrink-0 bg-emerald-50 rounded-lg px-2 py-1">
            <div className="text-emerald-700 font-medium">
              A: {Math.round(driveTimeA / 60)}min
            </div>
            <div className="text-emerald-700 font-medium">
              B: {Math.round(driveTimeB / 60)}min
            </div>
          </div>
        )}
      </header>

      {/* Mode toggle */}
      <div className="bg-white border-b border-gray-100 px-4 py-2 flex gap-2 items-center flex-shrink-0">
        <span className="text-xs text-gray-500 flex-shrink-0">Midpoint:</span>
        {(["geo", "drive"] as MidpointMode[]).map((m) => (
          <button
            key={m}
            onClick={() => handleModeChange(m)}
            className={`text-xs px-3 py-1 rounded-full border transition-colors ${
              mode === m
                ? "bg-emerald-500 border-emerald-500 text-white"
                : "border-gray-200 text-gray-500 hover:border-gray-300"
            }`}
          >
            {m === "geo" ? "Geographic" : "Drive time"}
          </button>
        ))}
        {midpointLoading && (
          <span className="text-xs text-gray-400 ml-1">Calculating…</span>
        )}
      </div>

      {/* Mobile map/list toggle */}
      <div className="md:hidden bg-white border-b border-gray-100 px-4 py-2 flex gap-2 flex-shrink-0">
        {(["map", "list"] as const).map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`text-sm px-4 py-1.5 rounded-full font-medium transition-colors ${
              view === v
                ? "bg-gray-900 text-white"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {v === "map" ? "Map" : "List"}
          </button>
        ))}
      </div>

      {/* Category filter */}
      <div className="bg-white py-2 flex-shrink-0">
        <CategoryFilter active={category} onChange={handleCategoryChange} />
      </div>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Map */}
        <div className={`flex-1 ${view === "list" ? "hidden md:block" : ""}`}>
          {midpoint && !midpointLoading ? (
            <MapView
              locationA={locationA}
              locationB={locationB}
              midpoint={midpoint}
              places={places}
              selectedPlace={selectedPlace}
              onPlaceSelect={setSelectedPlace}
            />
          ) : (
            <div className="h-full flex items-center justify-center bg-gray-100">
              <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
            </div>
          )}
        </div>

        {/* Place list */}
        <div
          className={`w-full md:w-80 lg:w-96 flex-shrink-0 overflow-y-auto bg-gray-50 space-y-2 p-3
                       ${view === "map" ? "hidden md:block" : ""}`}
        >
          {placesLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-24 bg-white rounded-xl animate-pulse" />
            ))
          ) : places.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-2xl mb-2">🗺️</p>
              <p className="text-gray-400">No results nearby</p>
              <p className="text-gray-300 text-sm mt-1">Try a different category</p>
            </div>
          ) : (
            places.map((place) => (
              <PlaceCard
                key={place.placeId}
                place={place}
                isSelected={selectedPlace?.placeId === place.placeId}
                onClick={() => {
                  setSelectedPlace(place);
                  setView("map");
                }}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
        </div>
      }
    >
      <ResultsContent />
    </Suspense>
  );
}
