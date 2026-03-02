import { NextRequest, NextResponse } from "next/server";
import { geographicMidpoint, interpolatePoint } from "@/lib/maps";
import type { LatLng } from "@/lib/types";

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const aStr = params.get("a");
  const bStr = params.get("b");
  const mode = params.get("mode") ?? "geo";

  if (!aStr || !bStr) {
    return NextResponse.json({ error: "a and b params required" }, { status: 400 });
  }

  const [aLat, aLng] = aStr.split(",").map(Number);
  const [bLat, bLng] = bStr.split(",").map(Number);

  if ([aLat, aLng, bLat, bLng].some(isNaN)) {
    return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
  }

  const a: LatLng = { lat: aLat, lng: aLng };
  const b: LatLng = { lat: bLat, lng: bLng };

  if (mode === "geo") {
    const midpoint = geographicMidpoint(a, b);
    return NextResponse.json({ midpoint, mode: "geo" });
  }

  try {
    const result = await driveMidpoint(a, b);
    return NextResponse.json(result);
  } catch (err) {
    console.error("Drive midpoint failed, falling back to geo:", err);
    const midpoint = geographicMidpoint(a, b);
    return NextResponse.json({ midpoint, mode: "geo", fallback: true });
  }
}

async function getDriveTimes(
  a: LatLng,
  mid: LatLng,
  b: LatLng
): Promise<{ timeA: number; timeB: number }> {
  const key = process.env.GOOGLE_MAPS_API_KEY!;

  const [resA, resB] = await Promise.all([
    fetch(
      `https://maps.googleapis.com/maps/api/directions/json?origin=${a.lat},${a.lng}&destination=${mid.lat},${mid.lng}&key=${key}`
    ),
    fetch(
      `https://maps.googleapis.com/maps/api/directions/json?origin=${b.lat},${b.lng}&destination=${mid.lat},${mid.lng}&key=${key}`
    ),
  ]);

  const [dataA, dataB] = await Promise.all([resA.json(), resB.json()]);

  if (dataA.status !== "OK" || dataB.status !== "OK") {
    throw new Error(`Directions API error: ${dataA.status} / ${dataB.status}`);
  }

  const timeA: number = dataA.routes[0].legs[0].duration.value;
  const timeB: number = dataB.routes[0].legs[0].duration.value;

  return { timeA, timeB };
}

async function driveMidpoint(a: LatLng, b: LatLng) {
  let fraction = 0.5;
  let midpoint = interpolatePoint(a, b, fraction);
  let lastTimeA = 0;
  let lastTimeB = 0;

  const ITERATIONS = 3;
  const TOLERANCE = 0.1;

  for (let i = 0; i < ITERATIONS; i++) {
    const { timeA, timeB } = await getDriveTimes(a, midpoint, b);
    lastTimeA = timeA;
    lastTimeB = timeB;

    const totalTime = timeA + timeB;
    if (totalTime === 0) break;

    const ratio = Math.abs(timeA - timeB) / Math.max(timeA, timeB);
    if (ratio < TOLERANCE) break;

    const adjustment = ((timeA - timeB) / totalTime) * 0.3;
    fraction = Math.max(0.2, Math.min(0.8, fraction - adjustment));
    midpoint = interpolatePoint(a, b, fraction);
  }

  return {
    midpoint,
    mode: "drive",
    driveTimeA: lastTimeA,
    driveTimeB: lastTimeB,
  };
}
