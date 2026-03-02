"use client";

import {
  APIProvider,
  Map,
  Marker,
  InfoWindow,
  useMap,
} from "@vis.gl/react-google-maps";
import { useEffect } from "react";
import type { LatLng, Place } from "@/lib/types";

interface MapContentProps {
  locationA: LatLng;
  locationB: LatLng;
  midpoint: LatLng;
  places: Place[];
  selectedPlace: Place | null;
  onPlaceSelect: (place: Place | null) => void;
}

function MapContent({
  locationA,
  locationB,
  midpoint,
  places,
  selectedPlace,
  onPlaceSelect,
}: MapContentProps) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    const bounds = new google.maps.LatLngBounds();
    bounds.extend(locationA);
    bounds.extend(locationB);
    bounds.extend(midpoint);
    places.forEach((p) => bounds.extend(p.latLng));
    map.fitBounds(bounds, { top: 60, right: 40, bottom: 40, left: 40 });
  }, [map, locationA, locationB, midpoint, places]);

  return (
    <>
      <Marker
        position={locationA}
        label={{ text: "A", color: "white", fontWeight: "bold" }}
        title="Person A"
      />
      <Marker
        position={locationB}
        label={{ text: "B", color: "white", fontWeight: "bold" }}
        title="Person B"
      />
      <Marker
        position={midpoint}
        icon={{
          path: google.maps.SymbolPath.CIRCLE,
          scale: 12,
          fillColor: "#10b981",
          fillOpacity: 1,
          strokeColor: "white",
          strokeWeight: 2,
        }}
        title="Midpoint"
      />

      {places.map((place) => (
        <Marker
          key={place.placeId}
          position={place.latLng}
          onClick={() => onPlaceSelect(place)}
          icon={{
            path: google.maps.SymbolPath.CIRCLE,
            scale: selectedPlace?.placeId === place.placeId ? 10 : 7,
            fillColor:
              selectedPlace?.placeId === place.placeId ? "#f59e0b" : "#6366f1",
            fillOpacity: 1,
            strokeColor: "white",
            strokeWeight: 2,
          }}
        />
      ))}

      {selectedPlace && (
        <InfoWindow
          position={selectedPlace.latLng}
          onCloseClick={() => onPlaceSelect(null)}
        >
          <div className="text-sm max-w-48">
            <p className="font-semibold text-gray-900">{selectedPlace.name}</p>
            {selectedPlace.rating !== undefined && (
              <p className="text-amber-500">★ {selectedPlace.rating.toFixed(1)}</p>
            )}
            <p className="text-gray-500 text-xs mt-0.5">{selectedPlace.address}</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

interface MapViewProps extends MapContentProps {}

export default function MapView(props: MapViewProps) {
  return (
    <APIProvider apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!}>
      <Map
        defaultCenter={props.midpoint}
        defaultZoom={13}
        gestureHandling="greedy"
        className="w-full h-full"
      >
        <MapContent {...props} />
      </Map>
    </APIProvider>
  );
}
