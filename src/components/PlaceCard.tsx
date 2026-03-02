"use client";

import type { Place } from "@/lib/types";

interface Props {
  place: Place;
  isSelected: boolean;
  onClick: () => void;
}

function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)}m away`;
  return `${(meters / 1000).toFixed(1)}km away`;
}

function StarRating({ rating }: { rating: number }) {
  const full = Math.round(rating);
  return (
    <span className="text-sm">
      <span className="text-amber-400">{"★".repeat(full)}{"☆".repeat(5 - full)}</span>
      <span className="text-gray-500 ml-1">{rating.toFixed(1)}</span>
    </span>
  );
}

export default function PlaceCard({ place, isSelected, onClick }: Props) {
  return (
    <div
      onClick={onClick}
      className={`flex gap-3 p-3 rounded-xl cursor-pointer transition-all border ${
        isSelected
          ? "border-emerald-400 bg-emerald-50 shadow-md"
          : "border-gray-100 bg-white hover:border-gray-300 hover:shadow-sm"
      }`}
    >
      {place.photoUri ? (
        <div className="w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={place.photoUri}
            alt={place.name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
      ) : (
        <div className="w-16 h-16 flex-shrink-0 rounded-lg bg-gray-100 flex items-center justify-center text-2xl">
          📍
        </div>
      )}

      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-gray-900 truncate">{place.name}</h3>
        {place.rating !== undefined && <StarRating rating={place.rating} />}
        <p className="text-xs text-gray-400 mt-0.5">
          {formatDistance(place.distanceFromMidpoint)}
          {place.userRatingCount !== undefined && (
            <span className="ml-2">({place.userRatingCount.toLocaleString()} reviews)</span>
          )}
        </p>
        <p className="text-xs text-gray-500 truncate mt-0.5">{place.address}</p>
      </div>
    </div>
  );
}
