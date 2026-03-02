"use client";

import type { PlaceCategory } from "@/lib/types";

const CATEGORIES: { id: PlaceCategory; label: string; emoji: string }[] = [
  { id: "food", label: "Food", emoji: "🍽️" },
  { id: "coffee", label: "Coffee", emoji: "☕" },
  { id: "parks", label: "Parks", emoji: "🌿" },
  { id: "bars", label: "Bars", emoji: "🍺" },
  { id: "activities", label: "Activities", emoji: "🎯" },
];

interface Props {
  active: PlaceCategory;
  onChange: (cat: PlaceCategory) => void;
}

export default function CategoryFilter({ active, onChange }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 px-4 no-scrollbar">
      {CATEGORIES.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onChange(cat.id)}
          className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full
                      text-sm font-medium transition-all ${
            active === cat.id
              ? "bg-emerald-500 text-white shadow-sm"
              : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
          }`}
        >
          <span>{cat.emoji}</span>
          <span>{cat.label}</span>
        </button>
      ))}
    </div>
  );
}
