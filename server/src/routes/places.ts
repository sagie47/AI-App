import { Router } from "express";

const router = Router();

const GOOGLE_PLACES_KEY =
  process.env.GOOGLE_PLACES_API_KEY

const mapPlace = (p: any) => {
  if (!p) return null;
  const placeId = p.id || p.placeId || p.place_id || p.resourceName || null;
  if (!placeId) return null;

  const name =
    p.displayName?.text ||
    p.displayName ||
    p.name ||
    p.primaryText ||
    p.mainText ||
    null;

  const formatted =
    p.formattedAddress ||
    p.formatted_address ||
    p.shortFormattedAddress ||
    p.vicinity ||
    p.secondaryText ||
    p.description ||
    null;

  return {
    placeId,
    mainText: name || formatted || "",
    secondaryText: formatted || undefined,
    description:
      p.description ||
      [name, formatted]
        .filter((v) => typeof v === "string" && v.length > 0)
        .join(" • "),
    website: p.websiteUri || p.website || undefined,
    googleMapsUrl:
      p.googleMapsUri ||
      p.url ||
      (placeId ? `https://maps.google.com/?q=place_id:${placeId}` : undefined),
  };
};

const requireApiKey = (res: any) => {
  if (!GOOGLE_PLACES_KEY) {
    res.status(500).json({ error: "Google Places API key is not configured." });
    return false;
  }
  return true;
};

router.get("/api/places/search", async (req, res) => {
  if (!requireApiKey(res)) return;

  const query = typeof req.query.query === "string" ? req.query.query.trim() : "";
  if (!query) {
    return res.status(400).json({ error: "query_required" });
  }

  try {
    const url = new URL("https://maps.googleapis.com/maps/api/place/textsearch/json");
    url.searchParams.set("query", query);
    url.searchParams.set("type", "establishment");
    url.searchParams.set("key", GOOGLE_PLACES_KEY!);

    const resp = await fetch(url.toString());
    const payload = await resp.json();

    const status = payload?.status;
    if (!resp.ok || (status && !["OK", "ZERO_RESULTS"].includes(status))) {
      const errorMessage = payload?.error_message || status || "places_search_failed";
      return res.status(resp.status >= 400 ? resp.status : 502).json({ error: errorMessage });
    }

    const places =
      Array.isArray(payload.results) && payload.results.length
        ? payload.results
          .map(mapPlace)
          .filter((p): p is NonNullable<ReturnType<typeof mapPlace>> => Boolean(p))
        : [];

    return res.json({ places, count: places.length });
  } catch (error: any) {
    console.error("Google Places search failed", error);
    return res.status(502).json({ error: "places_search_failed" });
  }
});

router.get("/api/places/:id", async (req, res) => {
  if (!requireApiKey(res)) return;

  const rawId = req.params.id;
  if (!rawId) return res.status(400).json({ error: "id_required" });
  const placeId = rawId.startsWith("places/") ? rawId.replace(/^places\//, "") : rawId;

  try {
    const url = new URL("https://maps.googleapis.com/maps/api/place/details/json");
    url.searchParams.set("place_id", placeId);
    url.searchParams.set("key", GOOGLE_PLACES_KEY!);
    url.searchParams.set("fields", "place_id,name,formatted_address,website,url");

    const resp = await fetch(url.toString());
    const payload = await resp.json();

    const status = payload?.status;
    if (status === "ZERO_RESULTS") {
      return res.status(404).json({ error: "place_not_found" });
    }
    if (!resp.ok || (status && status !== "OK")) {
      const errorMessage = payload?.error_message || status || "places_details_failed";
      return res.status(resp.status >= 400 ? resp.status : 502).json({ error: errorMessage });
    }

    const mapped = mapPlace(payload?.result);
    if (!mapped) {
      return res.status(404).json({ error: "place_not_found" });
    }

    return res.json({
      placeId: mapped.placeId,
      name: mapped.mainText,
      address: mapped.secondaryText ?? mapped.description,
      website: mapped.website ?? null,
      googleMapsUrl: mapped.googleMapsUrl ?? null,
    });
  } catch (error: any) {
    console.error("Google Places details failed", error);
    return res.status(502).json({ error: "places_details_failed" });
  }
});

export default router;
