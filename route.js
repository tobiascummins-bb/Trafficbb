// GET /api/route?from=PLACE_ID&to=PLACE_ID
// Returns live time, typical time, the Bajan quip, and a Waze deep link to the destination.
const { quipFor } = require("./_quips.js");

async function placeLatLng(placeId, key) {
  const r = await fetch(
    `https://places.googleapis.com/v1/places/${placeId}?fields=location,displayName&key=${key}`
  );
  const d = await r.json();
  return {
    lat: d.location?.latitude,
    lng: d.location?.longitude,
    name: d.displayName?.text || "",
  };
}

export default async function handler(req, res) {
  const from = req.query.from;
  const to = req.query.to;
  const key = process.env.GOOGLE_MAPS_KEY;
  if (!key) return res.status(500).json({ error: "Server not configured" });
  if (!from || !to) return res.status(400).json({ error: "missing from/to" });

  try {
    const [o, d] = await Promise.all([placeLatLng(from, key), placeLatLng(to, key)]);
    if (!o.lat || !d.lat) return res.status(400).json({ error: "bad_place" });

    const routeBody = {
      origin: { location: { latLng: { latitude: o.lat, longitude: o.lng } } },
      destination: { location: { latLng: { latitude: d.lat, longitude: d.lng } } },
      travelMode: "DRIVE",
      routingPreference: "TRAFFIC_AWARE",
      computeAlternativeRoutes: false,
    };
    const r = await fetch("https://routes.googleapis.com/directions/v2:computeRoutes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "routes.duration,routes.staticDuration,routes.distanceMeters",
      },
      body: JSON.stringify(routeBody),
    });
    const data = await r.json();
    const route = data.routes?.[0];
    if (!route) return res.status(404).json({ error: "no_route" });

    const liveSec = parseInt(route.duration); // e.g. "840s"
    const staticSec = parseInt(route.staticDuration || route.duration); // free-flow baseline
    const liveMin = Math.max(1, Math.round(liveSec / 60));
    const typicalMin = Math.max(1, Math.round(staticSec / 60));

    const q = quipFor(liveMin, typicalMin, from + to);

    // Waze deep link: navigate to destination from user's current location
    const waze = `https://waze.com/ul?ll=${d.lat},${d.lng}&navigate=yes&utm_source=trafficbb`;

    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=120");
    return res.status(200).json({
      fromName: o.name,
      toName: d.name,
      liveMin,
      typicalMin,
      deltaMin: Math.max(0, liveMin - typicalMin),
      quip: q.text,
      state: q.state,
      label: q.label,
      waze,
    });
  } catch (e) {
    return res.status(500).json({ error: "route_failed" });
  }
}
