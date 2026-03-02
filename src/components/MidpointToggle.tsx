"use client";

import type { MidpointMode } from "@/lib/types";

interface Props {
  mode: MidpointMode;
  onChange: (mode: MidpointMode) => void;
}

export default function MidpointToggle({ mode, onChange }: Props) {
  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700">Midpoint method</label>
      <div className="flex bg-gray-100 rounded-lg p-1 gap-1">
        {(["geo", "drive"] as MidpointMode[]).map((m) => (
          <button
            key={m}
            onClick={() => onChange(m)}
            className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all ${
              mode === m
                ? "bg-white text-emerald-600 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {m === "geo" ? "Geographic" : "Drive time"}
          </button>
        ))}
      </div>
      <p className="text-xs text-gray-400">
        {mode === "geo"
          ? "Calculates the exact middle point on the map"
          : "Finds where both people have equal drive time"}
      </p>
    </div>
  );
}
