"use client";

import { useEffect, useRef, useState } from "react";
import { setOptions, importLibrary } from "@googlemaps/js-api-loader";
import type { AddressLocation } from "@/lib/types";

interface Props {
  label: string;
  placeholder: string;
  onSelect: (location: AddressLocation) => void;
}

let mapsLoaded = false;

async function loadMapsAPI() {
  if (mapsLoaded) return;
  setOptions({
    key: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
    v: "weekly",
  });
  await importLibrary("places");
  mapsLoaded = true;
}

export default function AddressInput({ label, placeholder, onSelect }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [inputValue, setInputValue] = useState("");

  useEffect(() => {
    let isMounted = true;
    loadMapsAPI().then(() => {
      if (!isMounted || !inputRef.current) return;
      const autocomplete = new google.maps.places.Autocomplete(inputRef.current, {
        types: ["geocode", "establishment"],
        fields: ["formatted_address", "geometry"],
      });

      autocomplete.addListener("place_changed", () => {
        const place = autocomplete.getPlace();
        if (!place.geometry?.location) return;
        const address = place.formatted_address ?? inputRef.current?.value ?? "";
        setInputValue(address);
        onSelect({
          address,
          latLng: {
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng(),
          },
        });
      });
    });

    return () => {
      isMounted = false;
    };
  }, [onSelect]);

  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <input
        ref={inputRef}
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none
                   focus:ring-2 focus:ring-emerald-400 text-gray-900 placeholder-gray-400
                   text-base bg-white"
        autoComplete="off"
      />
    </div>
  );
}
