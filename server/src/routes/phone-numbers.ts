import type { Request, Response } from "express";
import { Router } from "express";
import type { Telnyx } from "telnyx";
import { telnyx } from "../telnyx";
import { requireAuth, syncUser } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth, syncUser);


const CA_PROVINCE_MAP: Record<string, string> = {
  ALBERTA: "AB",
  "BRITISH COLUMBIA": "BC",
  MANITOBA: "MB",
  "NEW BRUNSWICK": "NB",
  "NEWFOUNDLAND AND LABRADOR": "NL",
  "NOVA SCOTIA": "NS",
  ONTARIO: "ON",
  "PRINCE EDWARD ISLAND": "PE",
  QUEBEC: "QC",
  SASKATCHEWAN: "SK",
  "NORTHWEST TERRITORIES": "NT",
  NUNAVUT: "NU",
  YUKON: "YT",
};

const US_STATE_MAP: Record<string, string> = {
  ALABAMA: "AL",
  ALASKA: "AK",
  ARIZONA: "AZ",
  ARKANSAS: "AR",
  CALIFORNIA: "CA",
  COLORADO: "CO",
  CONNECTICUT: "CT",
  DELAWARE: "DE",
  FLORIDA: "FL",
  GEORGIA: "GA",
  HAWAII: "HI",
  IDAHO: "ID",
  ILLINOIS: "IL",
  INDIANA: "IN",
  IOWA: "IA",
  KANSAS: "KS",
  KENTUCKY: "KY",
  LOUISIANA: "LA",
  MAINE: "ME",
  MARYLAND: "MD",
  MASSACHUSETTS: "MA",
  MICHIGAN: "MI",
  MINNESOTA: "MN",
  MISSISSIPPI: "MS",
  MISSOURI: "MO",
  MONTANA: "MT",
  NEBRASKA: "NE",
  NEVADA: "NV",
  "NEW HAMPSHIRE": "NH",
  "NEW JERSEY": "NJ",
  "NEW MEXICO": "NM",
  "NEW YORK": "NY",
  "NORTH CAROLINA": "NC",
  "NORTH DAKOTA": "ND",
  OHIO: "OH",
  OKLAHOMA: "OK",
  OREGON: "OR",
  PENNSYLVANIA: "PA",
  "RHODE ISLAND": "RI",
  "SOUTH CAROLINA": "SC",
  "SOUTH DAKOTA": "SD",
  TENNESSEE: "TN",
  TEXAS: "TX",
  UTAH: "UT",
  VERMONT: "VT",
  VIRGINIA: "VA",
  WASHINGTON: "WA",
  "WEST VIRGINIA": "WV",
  WISCONSIN: "WI",
  WYOMING: "WY",
};

type AvailParams = {
  page: { number?: number; size?: number };
  filter: {
    country_code: string;
    phone_number?: {
      starts_with?: string;
      contains?: string;
      ends_with?: string;
    };
    locality?: string;
    administrative_area?: string;
    national_destination_code?: string;
    rate_center?: string;
    phone_number_type?: "local" | "toll_free" | "mobile";
    features?: string[]; // ['voice','sms'] etc.
    best_effort?: boolean;
    quickship?: boolean;
    reservable?: boolean;
    exclude_held_numbers?: boolean;
    // NOTE: no "limit" here; use page.size instead
  };
};

const toIso2Country = (input: string): string => {
  const v = input.trim().toUpperCase();
  if (v === "CA" || v === "CAN" || v === "CANADA") return "CA";
  if (v === "US" || v === "USA" || v === "UNITED STATES" || v === "UNITED STATES OF AMERICA") return "US";
  return v.slice(0, 2);
};

const toRegionCode = (country: string, adminRaw?: string): string | undefined => {
  if (!adminRaw) return undefined;
  const upper = adminRaw.trim().toUpperCase();
  if (!upper) return undefined;
  if (country === "CA") return CA_PROVINCE_MAP[upper] ?? upper.slice(0, 2);
  if (country === "US") return US_STATE_MAP[upper] ?? upper.slice(0, 2);
  return upper.length <= 4 ? upper : upper.slice(0, 2);
};

const cleanLocality = (value: string) => value.split(",")[0]?.trim() ?? "";

const toDebugUrl = (p: AvailParams) => {
  const url = new URL("https://api.telnyx.com/v2/available_phone_numbers");
  const { page, filter } = p;
  if (page.size) url.searchParams.set("page[size]", String(page.size));
  if (page.number) url.searchParams.set("page[number]", String(page.number));

  const setFilter = (key: string, value?: string | number | boolean | null) => {
    if (value === undefined || value === null || value === "" || value === false) return;
    url.searchParams.set(key, String(value));
  };

  setFilter("filter[country_code]", filter.country_code);
  setFilter("filter[administrative_area]", filter.administrative_area);
  setFilter("filter[locality]", filter.locality);
  setFilter("filter[national_destination_code]", filter.national_destination_code);
  setFilter("filter[rate_center]", filter.rate_center);
  setFilter("filter[phone_number_type]", filter.phone_number_type ?? undefined);
  if (Array.isArray(filter.features)) {
    filter.features.forEach((f) => url.searchParams.append("filter[features][]", f));
  }
  if (filter.phone_number?.starts_with) setFilter("filter[phone_number][starts_with]", filter.phone_number.starts_with);
  if (filter.phone_number?.contains) setFilter("filter[phone_number][contains]", filter.phone_number.contains);
  if (filter.phone_number?.ends_with) setFilter("filter[phone_number][ends_with]", filter.phone_number.ends_with);
  if (filter.best_effort) setFilter("filter[best_effort]", true);
  if (filter.quickship) setFilter("filter[quickship]", true);
  if (filter.reservable) setFilter("filter[reservable]", true);
  if (filter.exclude_held_numbers) setFilter("filter[exclude_held_numbers]", true);

  return url.toString();
};

function stripVanityFilters(p: AvailParams): AvailParams {
  const copy: AvailParams = JSON.parse(JSON.stringify(p));
  if (copy.filter.phone_number) {
    delete copy.filter.phone_number.starts_with;
    delete copy.filter.phone_number.contains;
    delete copy.filter.phone_number.ends_with;
    // remove empty object to keep request clean
    if (
      !copy.filter.phone_number.starts_with &&
      !copy.filter.phone_number.contains &&
      !copy.filter.phone_number.ends_with
    )
      delete (copy.filter as any).phone_number;
  }
  return copy;
}

function withBestEffort(p: AvailParams): AvailParams {
  return { ...p, filter: { ...p.filter, best_effort: true } };
}

function getTelnyxErrors(err: any) {
  // Telnyx SDK / fetch shapes we commonly see
  return (
    err?.errors ||
    err?.data?.errors ||
    err?.response?.data?.errors ||
    err?.raw?.errors ||
    []
  );
}
function isTelnyxErrorCode(err: unknown, code: string) {
  const arr = getTelnyxErrors(err as any);
  return Array.isArray(arr) && arr.some((e: any) => String(e?.code) === code);
}

// progressively widen location scope
async function searchTelnyxWithFallback(base: AvailParams, client: Telnyx) {
  const scopes: Array<(x: AvailParams) => AvailParams> = [
    (x) => x,
    (x) => {
      const y = structuredClone(x);
      delete y.filter.locality;
      return y;
    },
    (x) => {
      const y = structuredClone(x);
      delete y.filter.locality;
      delete y.filter.administrative_area;
      return y;
    },
    (x) => {
      const y = structuredClone(x);
      delete y.filter.locality;
      delete y.filter.administrative_area;
      delete y.filter.national_destination_code;
      delete y.filter.rate_center;
      return y;
    },
  ];

  for (const scope of scopes) {
    const strict = scope(base);

    // 1) strict
    try {
      console.debug("TELNYX DEBUG URL", toDebugUrl(strict));
      const r1 = await client.availablePhoneNumbers.list(strict as any);
      const d1 = Array.isArray(r1?.data) ? r1.data : [];
      if (d1.length > 0) return { data: d1, usedParams: strict };
    } catch (e: any) {
      console.log(e);
      // Only abort on obvious auth issues; otherwise fall through to best_effort
      if (e?.status === 401 || e?.status === 403) throw e;
      // else continue
    }

    // 2) relaxed with best_effort
    try {
      const relaxed = withBestEffort(strict);
      console.debug("TELNYX DEBUG URL", toDebugUrl(relaxed));
      const r2 = await client.availablePhoneNumbers.list(relaxed as any);
      const d2 = Array.isArray(r2?.data) ? r2.data : [];
      if (d2.length > 0) return { data: d2, usedParams: relaxed };
    } catch (e: any) {
      console.log(e);
      if (e?.status === 401 || e?.status === 403) throw e;
    }
  }

  const last = withBestEffort(scopes.at(-1)!(base));
  return { data: [], usedParams: last };
}

const formatMoney = (value: unknown, suffix: string) => {
  if (value === null || value === undefined) {
    return null;
  }

  let numeric: number;
  if (typeof value === "number") {
    numeric = value;
  } else if (typeof value === "string") {
    numeric = Number(value);
  } else if (typeof value === "object" && value !== null && "amount" in value) {
    const amount = (value as { amount?: string | number }).amount;
    numeric = typeof amount === "number" ? amount : Number(amount);
  } else {
    numeric = Number.NaN;
  }

  if (!Number.isFinite(numeric)) {
    return null;
  }

  return `$${numeric.toFixed(2)}${suffix}`;
};

const normaliseCapabilities = (input: unknown): string[] => {
  const collected = new Set<string>();

  const addText = (value: string | number) => {
    const trimmed = String(value).trim();
    if (trimmed.length > 0) {
      collected.add(trimmed.toUpperCase());
    }
  };

  const inspect = (value: unknown) => {
    if (value === null || value === undefined) {
      return;
    }
    if (typeof value === "string" || typeof value === "number") {
      addText(value);
      return;
    }
    if (Array.isArray(value)) {
      value.forEach(inspect);
      return;
    }
    if (typeof value === "object") {
      const record = value as Record<string, unknown>;

      const candidateKeys = [
        "name",
        "code",
        "feature",
        "feature_code",
        "value",
        "type",
        "label",
        "short_name",
      ];
      for (const key of candidateKeys) {
        if (key in record) {
          inspect(record[key]);
        }
      }

      for (const [key, val] of Object.entries(record)) {
        if (typeof val === "boolean") {
          if (val) {
            addText(key);
          }
          continue;
        }
        if (typeof val === "string" || typeof val === "number") {
          addText(val);
          continue;
        }
        if (val && typeof val === "object") {
          const nested = val as Record<string, unknown>;
          const truthyIndicators = ["enabled", "available", "supports"];
          if (truthyIndicators.some((indicator) => nested[indicator] === true)) {
            addText(key);
          }
          inspect(nested);
        }
      }
    }
  };

  inspect(input);
  return Array.from(collected);
};

router.get("/available", async (request: Request, response: Response) => {
  const client = telnyx;
  if (!client) {
    return response.status(500).json({ error: "Telnyx API key is not configured on the server." });
  }

  const rawStartsWith = Array.isArray(request.query.startsWith)
    ? request.query.startsWith[0]
    : request.query.startsWith;
  const rawContains = Array.isArray(request.query.contains)
    ? request.query.contains[0]
    : request.query.contains;
  const rawEndsWith = Array.isArray(request.query.endsWith)
    ? request.query.endsWith[0]
    : request.query.endsWith;
  const rawLocality = Array.isArray(request.query.locality)
    ? request.query.locality[0]
    : request.query.locality;
  const rawAdministrativeArea = Array.isArray(request.query.administrativeArea)
    ? request.query.administrativeArea[0]
    : request.query.administrativeArea;
  const rawNationalDestinationCode = Array.isArray(request.query.nationalDestinationCode)
    ? request.query.nationalDestinationCode[0]
    : request.query.nationalDestinationCode;
  const rawRateCenter = Array.isArray(request.query.rateCenter)
    ? request.query.rateCenter[0]
    : request.query.rateCenter;
  const rawCountryCode = Array.isArray(request.query.countryCode)
    ? request.query.countryCode[0]
    : request.query.countryCode;
  const rawPageSize = Array.isArray(request.query.pageSize)
    ? request.query.pageSize[0]
    : request.query.pageSize;
  const rawLimit = Array.isArray(request.query.limit) ? request.query.limit[0] : request.query.limit;
  const rawPhoneNumberType = Array.isArray(request.query.phoneNumberType)
    ? request.query.phoneNumberType[0]
    : request.query.phoneNumberType;

  const sanitizeVanity = (value: string) => value.trim().replace(/[^0-9A-Za-z+]/g, "").toUpperCase();
  const sanitizeAlpha = (value: string) => value.trim().replace(/[^A-Za-z\s-]/g, "");
  const sanitizeAreaCode = (value: string) => value.trim().replace(/[^0-9]/g, "").slice(0, 3);
  const sanitizeRateCenterValue = (value: string) => value.trim().replace(/[^A-Za-z\s-]/g, "").toUpperCase();

  const sanitizedPrefix = typeof rawStartsWith === "string" ? sanitizeVanity(rawStartsWith) : "";
  const sanitizedContains = typeof rawContains === "string" ? sanitizeVanity(rawContains) : "";
  const sanitizedEndsWith = typeof rawEndsWith === "string" ? sanitizeVanity(rawEndsWith) : "";
  const sanitizedLocality =
    typeof rawLocality === "string" ? cleanLocality(sanitizeAlpha(rawLocality)) : "";
  const adminAlpha =
    typeof rawAdministrativeArea === "string" ? sanitizeAlpha(rawAdministrativeArea).toUpperCase() : "";
  const sanitizedAreaCode =
    typeof rawNationalDestinationCode === "string" ? sanitizeAreaCode(rawNationalDestinationCode) : "";
  const sanitizedRateCenterValue =
    typeof rawRateCenter === "string" ? sanitizeRateCenterValue(rawRateCenter) : "";

  const accountCountry = process.env.ACCOUNT_COUNTRY_CODE || "CA"; // set in env
  const countryRaw =
    typeof rawCountryCode === "string" && rawCountryCode.trim().length > 0
      ? rawCountryCode
      : accountCountry;
  const countryCode = toIso2Country(countryRaw);
  const administrativeArea = toRegionCode(countryCode, adminAlpha);

  const requestedPageSize = typeof rawPageSize === "string" ? Number(rawPageSize) : Number(rawPageSize);
  const requestedLimit = typeof rawLimit === "string" ? Number(rawLimit) : Number(rawLimit);
  const normalizedLimit = Number.isFinite(requestedLimit)
    ? Math.min(Math.max(requestedLimit, 1), 100)
    : undefined;
  let pageSize = Math.min(Math.max(Number.isFinite(requestedPageSize) ? requestedPageSize : 15, 1), 50);
  if (normalizedLimit !== undefined) {
    pageSize = Math.min(pageSize, normalizedLimit, 50);
  }

  const allowedTypes = new Set(["local", "toll_free", "mobile"]);
  const sanitizedType =
    typeof rawPhoneNumberType === "string" && allowedTypes.has(rawPhoneNumberType)
      ? rawPhoneNumberType
      : "";

  const rawFeatures = request.query.features;
  let features: string[] = [];
  if (Array.isArray(rawFeatures)) {
    features = rawFeatures.flatMap((value) => String(value).split(","));
  } else if (typeof rawFeatures === "string") {
    features = rawFeatures.split(",");
  }
  const normalizedFeatures = Array.from(
    new Set(
      features
        .map((value) => value.trim().toLowerCase())
        .filter((value) => value.length > 0)
    )
  );
  if (!normalizedFeatures.includes("voice")) {
    normalizedFeatures.push("voice");
  }

  const parseBoolean = (value: unknown) =>
    typeof value === "string" && ["true", "1", "yes"].includes(value.toLowerCase());

  const params: AvailParams = {
    page: { number: 1, size: pageSize },
    filter: {
      country_code: countryCode,
      ...(sanitizedAreaCode && { national_destination_code: sanitizedAreaCode }),
      ...(administrativeArea && { administrative_area: administrativeArea }),
      ...(sanitizedLocality && { locality: sanitizedLocality }),
      ...(!sanitizedAreaCode && sanitizedRateCenterValue && { rate_center: sanitizedRateCenterValue }),
      ...(sanitizedType && { phone_number_type: sanitizedType as AvailParams["filter"]["phone_number_type"] }),
      features: normalizedFeatures,
      ...(parseBoolean(Array.isArray(request.query.quickship) ? request.query.quickship[0] : request.query.quickship) && {
        quickship: true,
      }),
      ...(parseBoolean(
        Array.isArray(request.query.reservable) ? request.query.reservable[0] : request.query.reservable
      ) && {
        reservable: true,
      }),
      ...(parseBoolean(
        Array.isArray(request.query.excludeHeldNumbers)
          ? request.query.excludeHeldNumbers[0]
          : request.query.excludeHeldNumbers
      ) && { exclude_held_numbers: true }),
      ...(sanitizedPrefix || sanitizedContains || sanitizedEndsWith
        ? {
            phone_number: {
              ...(sanitizedPrefix && { starts_with: sanitizedPrefix }),
              ...(sanitizedContains && { contains: sanitizedContains }),
              ...(sanitizedEndsWith && { ends_with: sanitizedEndsWith }),
            },
          }
        : {}),
    },
  };

  // After building params.filter:
  if (params.filter.rate_center && params.filter.national_destination_code) {
    // pick one; area code is usually broader
    delete params.filter.rate_center;
  }

  try {
    const vanityRequested = !!params.filter.phone_number;

    let { data, usedParams } = await searchTelnyxWithFallback(params, client);

    if ((!data || data.length === 0) && vanityRequested) {
      const noVanity = stripVanityFilters(params);
      ({ data, usedParams } = await searchTelnyxWithFallback(noVanity, client));
    }

   const numbers = (data ?? [])
     .filter((entry: any) => typeof entry?.phone_number === "string" && entry.phone_number.length > 0)
     .map((entry: any) => ({
       id: entry.phone_number,
       phoneNumber: entry.phone_number,
       locality: entry.locality ?? entry.rate_center ?? entry.region ?? "",
       isoCountry: entry.country_code ?? countryCode,
       capabilities: normaliseCapabilities(entry.features),
       monthlyCost: formatMoney(entry?.cost_information?.monthly_cost ?? entry?.monthly_cost, "/mo"),
       setupCost: formatMoney(entry?.cost_information?.upfront_cost ?? entry?.setup_cost, " setup"),
     }));

   return response.json({
     numbers,
     meta: {
       count: numbers.length,
       requestedPrefix: sanitizedPrefix || null,
       countryCode,
       scope: {
         locality: usedParams.filter.locality ?? null,
         administrativeArea: usedParams.filter.administrative_area ?? null,
       },
     },
   });
  } catch (error: any) {
    console.error("Telnyx available numbers lookup failed", error);
    const errors = getTelnyxErrors(error);
    const messageFromTelnyx =
      errors
        .map((entry: any) => entry?.detail || entry?.title)
        .find((d: unknown): d is string => typeof d === "string" && d.length > 0)
        ?? null;

    const fallbackMessage =
      typeof error === "object" && error !== null && "message" in error
        ? String((error as { message?: unknown }).message)
        : "Unexpected error while contacting Telnyx.";

    return response.status(502).json({ error: messageFromTelnyx ?? fallbackMessage });
  }
});

export default router;





