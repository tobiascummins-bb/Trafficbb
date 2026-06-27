// GET /api/autocomplete?q=peter pan
// Returns Barbados-biased place predictions. Key stays server-side.
export default async function handler(req, res) {
  const q = (req.query.q || "").trim();
  if (q.length < 2) return res.status(200).json({ predictions: [] });

  const key = process.env.GOOGLE_MAPS_KEY;
  if (!key) return res.status(500).json({ error: "Server not configured" });

  // Places Autocomplete (New) — bias hard to Barbados
  const body = {
    input: q,
    includedRegionCodes: ["bb"],
    locationBias: {
      circle: {
        center: { latitude: 13.1939, longitude: -59.5432 },
        radius: 35000.0, // ~island-wide
      },
    },
  };

  try {
    const r = await fetch("https://places.googleapis.com/v1/places:autocomplete", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key },
      body: JSON.stringify(body),
    });
    const data = await r.json();
    const predictions = (data.suggestions || [])
      .filter((s) => s.placePrediction)
      .map((s) => ({
        id: s.placePrediction.placeId,
        main: s.placePrediction.structuredFormat?.mainText?.text || s.placePrediction.text?.text || "",
        secondary: s.placePrediction.structuredFormat?.secondaryText?.text || "",
      }))
      .slice(0, 5);
    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=120");
    return res.status(200).json({ predictions });
  } catch (e) {
    return res.status(500).json({ error: "autocomplete_failed" });
  }
}
