import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const address = req.nextUrl.searchParams.get("address");
  if (!address) {
    return NextResponse.json({ error: "address param required" }, { status: 400 });
  }

  const url = new URL("https://maps.googleapis.com/maps/api/geocode/json");
  url.searchParams.set("address", address);
  url.searchParams.set("key", process.env.GOOGLE_MAPS_API_KEY!);

  const res = await fetch(url.toString());
  const data = await res.json();

  if (data.status !== "OK" || !data.results?.[0]) {
    return NextResponse.json(
      { error: "Geocoding failed", status: data.status },
      { status: 422 }
    );
  }

  const location = data.results[0].geometry.location;
  return NextResponse.json({
    lat: location.lat,
    lng: location.lng,
    formattedAddress: data.results[0].formatted_address,
  });
}
