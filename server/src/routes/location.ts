import type { Request, Response } from "express";
import { Router } from "express";

type Region = {
  country: string;
  adminArea?: string | null;
  cityHint?: string | null;
  npaHint?: string | null;
};

type CoarseLocationRequest =
  | { method: "postal"; value?: unknown }
  | { method: "geolocation"; value?: unknown }
  | { method: "ip"; value?: unknown };

const caPostalMap: Record<string, string> = {
  A: "NL",
  B: "NS",
  C: "PE",
  E: "NB",
  G: "QC",
  H: "QC",
  J: "QC",
  K: "ON",
  L: "ON",
  M: "ON",
  N: "ON",
  P: "ON",
  R: "MB",
  S: "SK",
  T: "AB",
  V: "BC",
  X: "NT",
  Y: "YT",
};

const router = Router();
type FetchInput = Parameters<typeof fetch>[0];
type FetchInit = Parameters<typeof fetch>[1];

const fetchWithTimeout = async (input: FetchInput, init: FetchInit = {}, timeoutMs = 8000) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } catch (error) {
    if ((error as any)?.name === "AbortError") {
      console.warn(
        "location fetch timed out",
        input instanceof URL ? input.toString() : String(input)
      );
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
};
const reverseGeocode = async (
  lat: number,
  lng: number
): Promise<{ country: string; adminArea?: string; city?: string } | null> => {
  const openCageKey = process.env.OPENCAGE_API_KEY;
  if (openCageKey) {
    try {
      const params = new URLSearchParams({
        key: openCageKey,
        q: `${lat},${lng}`,
        limit: "1",
        no_annotations: "1",
      });
      const response = await fetchWithTimeout(`https://api.opencagedata.com/geocode/v1/json?${params.toString()}`);
      if (response.ok) {
        const payload = (await response.json()) as {
          results?: Array<{ components?: Record<string, string> }>;
        };
        const components = payload.results?.[0]?.components;
        if (components) {
          return {
            country: components.country_code?.toUpperCase() ?? components.country_code ?? "",
            adminArea:
              components.state_code?.toUpperCase() ??
              components.state?.toUpperCase() ??
              components.province?.toUpperCase() ??
              undefined,
            city: components.city || components.town || components.county || undefined,
          };
        }
      }
    } catch (error) {
      console.warn("reverseGeocode failed", error);
    }
  }

  return null;
};

const ipGeoFromRequest = async (
  req: Request
): Promise<{ country: string; adminArea?: string; city?: string }> => {
  const ipInfoToken = process.env.IPINFO_TOKEN;
  const forwarded = req.headers["x-forwarded-for"];
  const clientIp = Array.isArray(forwarded)
    ? forwarded[0]
    : forwarded?.split(",")[0]?.trim() || req.socket.remoteAddress || "";

  if (ipInfoToken && clientIp) {
    try {
      const response = await fetchWithTimeout(`https://ipinfo.io/${clientIp}/json?token=${ipInfoToken}`);
      if (response.ok) {
        const payload = (await response.json()) as {
          country?: string;
          region?: string;
          city?: string;
        };
        if (payload.country) {
          return {
            country: payload.country,
            adminArea: payload.region,
            city: payload.city,
          };
        }
      }
    } catch (error) {
      console.warn("ipInfo lookup failed", error);
    }
  }

  return {
    country: "US",
  };
};

const resolvePostalRegion = (postalRaw: unknown): Region | null => {
  if (typeof postalRaw !== "string") {
    return null;
  }
  const postal = postalRaw.toUpperCase().trim();

  if (/^[A-Z]\d[A-Z]/.test(postal) && caPostalMap[postal[0]]) {
    return { country: "CA", adminArea: caPostalMap[postal[0]] };
  }

  if (/^\d{5}(-\d{4})?$/.test(postal)) {
    return { country: "US" };
  }

  return null;
};

router.post("/resolve", async (req: Request, res: Response) => {
  const { method, value } = req.body as CoarseLocationRequest;

  let region: Region | null = null;

  if (method === "postal") {
    region = resolvePostalRegion(value);
  }

  if (!region && method === "geolocation" && value && typeof value === "object") {
    const { lat, lng } = value as { lat?: number; lng?: number };
    if (typeof lat === "number" && typeof lng === "number") {
      const geocode = await reverseGeocode(lat, lng);
      if (geocode?.country) {
        region = {
          country: geocode.country.toUpperCase(),
          adminArea: geocode.adminArea?.toUpperCase(),
          cityHint: geocode.city ?? null,
        };
      }
    }
  }

  if (!region) {
    const ipGeo = await ipGeoFromRequest(req);
    region = {
      country: ipGeo.country.toUpperCase(),
      adminArea: ipGeo.adminArea?.toUpperCase(),
      cityHint: ipGeo.city ?? null,
    };
  }

  console.log('Resolved region:', region);
  return res.json(region);
});

export default router;







