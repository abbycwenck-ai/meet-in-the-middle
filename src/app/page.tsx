"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import MidpointToggle from "@/components/MidpointToggle";
import { encodeResultsUrl } from "@/lib/maps";
import type { AddressLocation, MidpointMode } from "@/lib/types";

// Dynamic import to avoid SSR issues with Google Maps API
const AddressInput = dynamic(() => import("@/components/AddressInput"), {
  ssr: false,
  loading: () => (
    <div className="h-12 bg-gray-100 rounded-xl animate-pulse" />
  ),
});

export default function HomePage() {
  const router = useRouter();
  const [locationA, setLocationA] = useState<AddressLocation | null>(null);
  const [locationB, setLocationB] = useState<AddressLocation | null>(null);
  const [mode, setMode] = useState<MidpointMode>("geo");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(async () => {
    if (!locationA || !locationB) {
      setError("Please select both addresses from the dropdown.");
      return;
    }
    setLoading(true);
    setError(null);

    const url = encodeResultsUrl({
      addrA: locationA.address,
      addrB: locationB.address,
      latA: locationA.latLng.lat,
      lngA: locationA.latLng.lng,
      latB: locationB.latLng.lat,
      lngB: locationB.latLng.lng,
      mode,
      category: "food",
    });

    router.push(url);
  }, [locationA, locationB, mode, router]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo / Hero */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-3">📍</div>
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight">
            Meet in the Middle
          </h1>
          <p className="text-gray-500 mt-2 text-lg">
            Find the perfect spot between two places
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl p-6 space-y-5">
          <AddressInput
            label="Your location"
            placeholder="Enter your address..."
            onSelect={setLocationA}
          />
          <AddressInput
            label="Their location"
            placeholder="Enter their address..."
            onSelect={setLocationB}
          />

          <MidpointToggle mode={mode} onChange={setMode} />

          {error && (
            <p className="text-red-500 text-sm text-center">{error}</p>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading || !locationA || !locationB}
            className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-200
                       text-white disabled:text-gray-400 font-semibold py-3.5 rounded-xl
                       transition-colors text-lg shadow-sm disabled:cursor-not-allowed
                       active:scale-95"
          >
            {loading ? "Finding middle..." : "Find the Middle"}
          </button>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          Start typing an address and select from the dropdown
        </p>
      </div>
    </main>
  );
}
