import React, { useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import { Loader2, MapPin, Search } from "lucide-react";
import { CoarseLocation, getCoarseLocation, hasGeolocationSupport } from "@/lib/location";
import { buildApiUrl } from "@/lib/api";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

type ApiNumber = {
  id: string;
  phoneNumber: string;
  locality?: string | null;
  isoCountry?: string | null;
  capabilities: unknown;
  monthlyCost?: string | null;
  setupCost?: string | null;
};

type UiNumber = {
  id: string;
  e164: string;
  displayNumber: string;
  region: string;
  capsLine: string | null;
  priceLine: string | null;
  locality: string | null;
  isoCountry: string | null;
  administrativeArea: string | null;
};

type ResolvedRegion = {
  country: string;
  adminArea?: string | null;
  cityHint?: string | null;
  npaHint?: string | null;
};

const formatE164 = (e164?: string) => {
  if (!e164) return "";
  const m = e164.match(/^\+1(\d{3})(\d{3})(\d{4})$/);
  return m ? `+1 (${m[1]}) ${m[2]}-${m[3]}` : e164;
};

const countryName = (iso?: string) => {
  if (!iso) return "";
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(iso) || iso;
  } catch {
    return iso;
  }
};

const regionLabel = (locality?: string | null, administrativeArea?: string | null, iso?: string | null) => {
  if (locality && administrativeArea) return `${locality}, ${administrativeArea}`;
  if (locality) return locality;
  if (administrativeArea) return administrativeArea;
  return countryName(iso || undefined) || "Region not specified";
};

const normalizeCaps = (caps: unknown): string[] => {
  const collected = new Set<string>();
  const addText = (value: string | number) => {
    const trimmed = String(value).trim();
    if (!trimmed || trimmed.toLowerCase() === "[object object]") return;
    collected.add(trimmed.toUpperCase());
  };
  const inspect = (value: unknown, parentKey?: string) => {
    if (value === null || value === undefined) return;
    if (typeof value === "string" || typeof value === "number") {
      addText(value);
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((item) => inspect(item));
      return;
    }
    if (typeof value === "object") {
      const record = value as Record<string, unknown>;
      const candidateKeys = ["name", "code", "feature", "feature_code", "value", "type", "label", "short_name"];
      for (const key of candidateKeys) {
        if (key in record) inspect(record[key], key);
      }
      let hasTruthyFlag = false;
      for (const [key, val] of Object.entries(record)) {
        if (typeof val === "boolean") {
          if (val) {
            hasTruthyFlag = true;
            addText(parentKey ?? key);
          }
          continue;
        }
        inspect(val, key);
      }
      if (hasTruthyFlag && parentKey) addText(parentKey);
    }
  };
  inspect(caps);
  return Array.from(collected);
};

const toUi = (n: ApiNumber, administrativeArea?: string | null): UiNumber => {
  const caps = normalizeCaps(n.capabilities);
  return {
    id: n.id,
    e164: n.phoneNumber,
    displayNumber: formatE164(n.phoneNumber),
    region: regionLabel(n.locality ?? null, administrativeArea ?? null, n.isoCountry ?? null),
    capsLine: caps.length ? caps.join(" • ") : null,
    priceLine: [n.monthlyCost, n.setupCost].filter(Boolean).join(" • ") || null,
    locality: n.locality ?? null,
    isoCountry: n.isoCountry ?? null,
    administrativeArea: administrativeArea ?? null,
  };
};

interface PhoneNumberStepProps {
  agentId: string | null;
  onBack: () => void;
  onNext: () => void;
}

const PhoneNumberStep = ({ agentId, onBack, onNext }: PhoneNumberStepProps) => {
  const { getToken } = useAuth();
  const [isLoadingNumbers, setIsLoadingNumbers] = useState(false);
  const [availableNumbers, setAvailableNumbers] = useState<UiNumber[]>([]);
  const [selectedNumberId, setSelectedNumberId] = useState("");
  const [numbersError, setNumbersError] = useState<string | null>(null);
  const [locationStatus, setLocationStatus] = useState<"idle" | "resolving" | "resolved" | "error">("idle");
  const [isProvisioning, setIsProvisioning] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const supportsGeolocation = hasGeolocationSupport();

  const fetchTelnyxNumbers = async (region: ResolvedRegion) => {
    setIsLoadingNumbers(true);
    setNumbersError(null);
    setAvailableNumbers([]);
    setSelectedNumberId("");

    try {
      const token = await getToken();
      if (!token) {
        throw new Error("Please sign in again to load available numbers.");
      }

      const params = new URLSearchParams();
      params.set("countryCode", region.country);
      if (region.adminArea) params.set("administrativeArea", region.adminArea);
      if (region.cityHint) params.set("locality", region.cityHint);

      const response = await fetch(buildApiUrl(`/api/phone-numbers/available?${params.toString()}`), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        const detail = payload?.error ? String(payload.error) : `Telnyx request failed (${response.status})`;
        throw new Error(detail);
      }

      const json = payload || {};
      const uiNumbers = json.numbers?.map((n: ApiNumber) => toUi(n, json.meta?.scope?.administrativeArea ?? null)) ?? [];
      setAvailableNumbers(uiNumbers);
    } catch (error) {
      console.error("Failed to fetch Telnyx numbers", error);
      setNumbersError(error instanceof Error ? error.message : "Unable to load Telnyx numbers right now.");
    } finally {
      setIsLoadingNumbers(false);
    }
  };

  const resolveRegionViaBackend = async (payload: CoarseLocation) => {
    setLocationStatus("resolving");
    setLocationError(null);
    try {
      const response = await fetch(buildApiUrl("/api/location/resolve"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "Location resolution failed");
      }

      const region = (await response.json()) as ResolvedRegion;
      setLocationStatus("resolved");
      await fetchTelnyxNumbers(region);
    } catch (error) {
      console.error("Failed to resolve location", error);
      setLocationStatus("error");
      setLocationError(error instanceof Error ? error.message : "Unable to resolve location");
    }
  };

  const handleAutomaticLocation = async () => {
    setLocationStatus("resolving");
    setLocationError(null);

    try {
      const coarse = await getCoarseLocation();
      await resolveRegionViaBackend(coarse);
    } catch (error) {
      console.error("Automatic location lookup failed", error);
      setLocationStatus("error");
      setLocationError("We couldn't detect your location. Try entering a postal or ZIP.");
    }
  };

  const handlePurchase = async () => {
    if (!selectedNumberId || !agentId) {
      setNumbersError("Please select a number and ensure an agent is created.");
      return;
    }

    setIsProvisioning(true);
    setNumbersError(null);
    try {
      const token = await getToken();
      const response = await fetch(buildApiUrl("/api/numbers/provision"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ assistantId: agentId, e164: selectedNumberId }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.error || "Failed to provision number.");
      }
      onNext();
    } catch (e) {
      setNumbersError(e instanceof Error ? e.message : "An unexpected error occurred during purchase.");
    } finally {
      setIsProvisioning(false);
    }
  };

  const isResolvingLocation = locationStatus === "resolving";

  return (
    <div className="config-card animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="config-card-header">
        <h3 className="config-card-title">Select a Phone Number</h3>
        <p className="config-card-description">
          Choose a phone number for your agent. You can use your current location to find numbers near you.
        </p>
      </div>
      <div className="config-card-content">
        <div className="space-y-6">
          {supportsGeolocation && (
            <button
              onClick={handleAutomaticLocation}
              disabled={isResolvingLocation}
              className="px-6 py-3 bg-zinc-100 text-zinc-900 rounded-full font-medium text-base hover:bg-zinc-200 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              {isResolvingLocation ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Locating…
                </>
              ) : (
                <>
                  <Search className="h-5 w-5" />
                  Use my location
                </>
              )}
            </button>
          )}

          {locationError && <p className="text-sm font-medium text-red-500">{locationError}</p>}
          {numbersError && <p className="text-sm font-medium text-red-500">{numbersError}</p>}

          {isLoadingNumbers ? (
            <div className="flex items-center justify-center py-12 text-zinc-500">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Fetching inventory...
            </div>
          ) : availableNumbers.length > 0 ? (
            <ScrollArea className="h-[400px] rounded-2xl border border-zinc-200 bg-zinc-50/30 p-2">
              <RadioGroup value={selectedNumberId} onValueChange={setSelectedNumberId} className="space-y-2">
                {availableNumbers.map((n) => (
                  <label
                    key={n.id}
                    className="flex cursor-pointer items-start gap-4 rounded-xl p-4 transition-colors hover:bg-zinc-100/50 has-[:checked]:bg-white has-[:checked]:border-zinc-300 has-[:checked]:shadow-lg"
                  >
                    <RadioGroupItem value={n.id} className="mt-1" />
                    <div className="flex flex-1 flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <p className="text-lg font-semibold tracking-tight text-zinc-900">{n.displayNumber}</p>
                        {n.capsLine && (
                          <Badge variant="secondary" className="bg-zinc-100 text-zinc-600 border-zinc-200">
                            {n.capsLine}
                          </Badge>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-500">
                        <span className="flex items-center gap-1.5">
                          <MapPin className="h-4 w-4" /> {n.region}
                        </span>
                      </div>
                      {n.priceLine && (
                        <div className="mt-2 text-sm font-medium text-zinc-500">{n.priceLine}</div>
                      )}
                    </div>
                  </label>
                ))}
              </RadioGroup>
            </ScrollArea>
          ) : locationStatus === "resolved" ? (
            <div className="rounded-2xl border-2 border-dashed border-zinc-200 p-8 text-center text-zinc-500">
              No numbers are currently available in your area.
            </div>
          ) : null}
        </div>

        <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between pt-8 mt-8 border-t border-zinc-100">
          <button
            onClick={onBack}
            className="px-8 py-4 bg-white border border-zinc-200 text-zinc-900 rounded-full font-medium text-lg hover:bg-zinc-50 transition-all active:scale-95"
          >
            Back
          </button>
          <button
            onClick={handlePurchase}
            disabled={!selectedNumberId || isProvisioning}
            className="px-8 py-4 bg-zinc-900 text-white rounded-full font-medium text-lg hover:bg-black transition-all hover:scale-105 active:scale-95 shadow-xl shadow-zinc-900/20 disabled:opacity-50 disabled:pointer-events-none"
          >
            {isProvisioning ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
            Purchase & Finish
          </button>
        </div>
      </div>
    </div>
  );
};

export default PhoneNumberStep;
