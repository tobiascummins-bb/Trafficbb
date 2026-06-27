// GET /api/corridor?flat=&flng=&tlat=&tlng=
// Live state for a fixed corridor (island roundup). Uses raw coords.
const { quipFor, bucket } = require("./_quips.js");

const ROUNDUP_LINES = {
  flow: "Runnin' sweet, gss 'long",
  light: "Movin' alright, easy",
  slow: "Crawlin' a bit, mind de pace",
  jam: "Lock off — carry patience",
};

export default async function handler(req, res) {
  const { flat, flng, tlat, tlng } = req.query;
  const key = process.env.GOOGLE_MAPS_KEY;
  if (!key) return res.status(500).json({ error: "Server not configured" });
  if (!flat || !tlat) return res.status(400).json({ error: "missing coords" });

  try {
    const r = await fetch("https://routes.googleapis.com/directions/v2:computeRoutes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "routes.duration,routes.staticDuration",
      },
      body: JSON.stringify({
        origin: { location: { latLng: { latitude: +flat, longitude: +flng } } },
        destination: { location: { latLng: { latitude: +tlat, longitude: +tlng } } },
        travelMode: "DRIVE",
        routingPreference: "TRAFFIC_AWARE",
      }),
    });
    const data = await r.json();
    const route = data.routes?.[0];
    if (!route) return res.status(404).json({ error: "no_route" });
    const liveMin = Math.max(1, Math.round(parseInt(route.duration) / 60));
    const typicalMin = Math.max(1, Math.round(parseInt(route.staticDuration || route.duration) / 60));
    const b = bucket(typicalMin > 0 ? liveMin / typicalMin : 1);
    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=120");
    return res.status(200).json({
      state: b.key,
      label: b.label,
      quip: ROUNDUP_LINES[b.key],
      deltaMin: Math.max(0, liveMin - typicalMin),
    });
  } catch (e) {
    return res.status(500).json({ error: "corridor_failed" });
  }
}
