import React, { useEffect, useRef, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { buildApiUrl } from "@/lib/api";
import {
  CoarseLocation,
  getCachedPostal,
  getCoarseLocation,
  hasGeolocationSupport,
  setCachedPostal,
} from "@/lib/location";
import {
  Loader2,
  Phone,
  ShieldCheck,
  Clock3,
  Sparkles,
  Plus,
  UserRound,
  CheckCircle2,
  AlertTriangle,
  MapPin,
} from "lucide-react";

// Pretty-print +1XXXXXXXXXX → +1 (XXX) XXX-XXXX (US/CA); else leave E.164
const formatE164 = (e164?: string) => {
  if (!e164) return "";
  const m = e164.match(/^\+1(\d{3})(\d{3})(\d{4})$/);
  return m ? `+1 (${m[1]}) ${m[2]}-${m[3]}` : e164;
};

// "US" → "United States" (fallback to ISO if unsupported)
const countryName = (iso?: string) => {
  if (!iso) return "";
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(iso) || iso;
  } catch {
    return iso;
  }
};

// Compose "City, ST" → fallback to country name → fallback text
const regionLabel = (locality?: string | null, administrativeArea?: string | null, iso?: string | null) => {
  if (locality && administrativeArea) return `${locality}, ${administrativeArea}`;
  if (locality) return locality;
  if (administrativeArea) return administrativeArea;
  return countryName(iso || undefined) || "Region not specified";
};

const cleanLocality = (value: string) => value.split(",")[0]?.trim() ?? "";

// Normalize capabilities of various shapes into an uppercase string[]
const normalizeCaps = (caps: unknown): string[] => {
  const collected = new Set<string>();

  const addText = (value: string | number) => {
    const trimmed = String(value).trim();
    if (!trimmed || trimmed.toLowerCase() === "[object object]") {
      return;
    }
    collected.add(trimmed.toUpperCase());
  };

  const inspect = (value: unknown, parentKey?: string) => {
    if (value === null || value === undefined) {
      return;
    }
    if (typeof value === "string" || typeof value === "number") {
      addText(value);
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((item) => {
        inspect(item);
      });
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
          inspect(record[key], key);
        }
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

      if (hasTruthyFlag && parentKey) {
        addText(parentKey);
      }
    }
  };

  inspect(caps);
  return Array.from(collected);
};

type ProvisioningStatus = "ordering" | "ordered" | "active" | "error";
type PurchaseStatus = ProvisioningStatus | "idle" | "submitting";

type ApiNumber = {
  id: string;
  phoneNumber: string;
  locality?: string | null;
  isoCountry?: string | null;
  capabilities: unknown; // <-- was string[]
  monthlyCost?: string | null;
  setupCost?: string | null;
  // administrativeArea?: string | null; // if you add later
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
  raw: ApiNumber;
};

type ResolvedRegion = {
  country: string;
  adminArea?: string | null;
  cityHint?: string | null;
  npaHint?: string | null;
};

type FilterOverrides = {
  countryCode?: string;
  locality?: string;
  administrativeArea?: string;
  nationalDestinationCode?: string;
  rateCenter?: string;
};

const toUi = (n: ApiNumber, administrativeArea?: string | null): UiNumber => {
  const caps = normalizeCaps(n.capabilities);
  return {
    id: n.id,
    e164: n.phoneNumber, // keep raw
    displayNumber: formatE164(n.phoneNumber),
    region: regionLabel(n.locality ?? null, administrativeArea ?? null, n.isoCountry ?? null),
    capsLine: caps.length ? caps.join(" • ") : null, // <-- normalized
    priceLine: [n.monthlyCost, n.setupCost].filter(Boolean).join(" • ") || null,
    locality: n.locality ?? null,
    isoCountry: n.isoCountry ?? null,
    administrativeArea: administrativeArea ?? null,
    raw: n,
  };
};

const featureOptions = [
  { value: "voice", label: "Voice" },
  { value: "sms", label: "SMS" },
  { value: "mms", label: "MMS" },
  { value: "fax", label: "Fax" },
  { value: "hd_voice", label: "HD Voice" },
  { value: "emergency", label: "Emergency" },
];

const PHONE_NUMBER_TYPE_OPTIONS = [
  { value: "local", label: "Local" },
  { value: "toll_free", label: "Toll-free" },
  { value: "mobile", label: "Mobile" },
];

const DEFAULT_COUNTRY_CODE = "US";
const DEFAULT_LIMIT = "30";

const SANITIZE_VANITY_REGEX = /[^0-9A-Za-z+]/g;
const SANITIZE_ALPHA_REGEX = /[^A-Za-z\s-]/g;
const SANITIZE_AREA_CODE_REGEX = /[^0-9]/g;
const SANITIZE_COUNTRY_REGEX = /[^A-Za-z]/g;

const sanitizeVanity = (value: string) => value.trim().replace(SANITIZE_VANITY_REGEX, "").toUpperCase();
const sanitizeAlpha = (value: string) => value.trim().replace(SANITIZE_ALPHA_REGEX, "");
const sanitizeRateCenter = (value: string) => value.trim().replace(SANITIZE_ALPHA_REGEX, "").toUpperCase();
const sanitizeCountryCode = (value: string) =>
  value.trim().replace(SANITIZE_COUNTRY_REGEX, "").toUpperCase().slice(0, 4);
const sanitizeAreaCode = (value: string) => value.trim().replace(SANITIZE_AREA_CODE_REGEX, "").slice(0, 6);

const normalizeLimit = (raw: string) => {
  const numeric = Number.parseInt(raw, 10);
  if (!Number.isFinite(numeric)) {
    return 15;
  }
  return Math.min(Math.max(numeric, 1), 100);
};

const CallManagement = () => {
  const [createdNumber, setCreatedNumber] = useState<ApiNumber | null>(null);
  const [selectedAgent, setSelectedAgent] = useState("");
  const [assignStatus, setAssignStatus] = useState<"idle" | "assigning" | "assigned">("idle");
  const [lastAssignedAgent, setLastAssignedAgent] = useState<string | null>(null);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isLoadingNumbers, setIsLoadingNumbers] = useState(false);
  const [availableNumbers, setAvailableNumbers] = useState<UiNumber[]>([]);
  const [selectedNumberId, setSelectedNumberId] = useState("");
  const [numbersError, setNumbersError] = useState<string | null>(null);
  const [provisioningId, setProvisioningId] = useState<string | null>(null);
  const [provisioningStatus, setProvisioningStatus] = useState<PurchaseStatus>("idle");
  const [provisioningError, setProvisioningError] = useState<string | null>(null);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);

  const [numberSearch, setNumberSearch] = useState("TACO");
  const [numberContains, setNumberContains] = useState("");
  const [numberEndsWith, setNumberEndsWith] = useState("");
  const [locality, setLocality] = useState("");
  const [administrativeArea, setAdministrativeArea] = useState("");
  const [nationalDestinationCode, setNationalDestinationCode] = useState("");
  const [rateCenter, setRateCenter] = useState("");
  const [countryCode, setCountryCode] = useState(DEFAULT_COUNTRY_CODE);
  const [phoneNumberType, setPhoneNumberType] = useState<string>("local");
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [bestEffort, setBestEffort] = useState(false);
  const [quickship, setQuickship] = useState(false);
  const [reservable, setReservable] = useState(false);
  const [excludeHeldNumbers, setExcludeHeldNumbers] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const [postalInput, setPostalInput] = useState(() => getCachedPostal() ?? "");
  const [resolvedRegion, setResolvedRegion] = useState<ResolvedRegion | null>(null);
  const [locationStatus, setLocationStatus] = useState<"idle" | "resolving" | "resolved" | "error">("idle");
  const [locationError, setLocationError] = useState<string | null>(null);
  const supportsGeolocation = hasGeolocationSupport();

  const [agentId, setAgentId] = useState<string | null>(null);
  const [agentName, setAgentName] = useState<string | null>(null);
  const [isLoadingAgent, setIsLoadingAgent] = useState(false);
  const [agentError, setAgentError] = useState<string | null>(null);

  useEffect(() => {
    const loadPrimaryAgent = async () => {
      setIsLoadingAgent(true);
      setAgentError(null);
      try {
        const resp = await fetch(buildApiUrl("/api/assistants"));
        const text = await resp.text();
        if (!resp.ok) {
          throw new Error(text || `Failed to load assistants (${resp.status})`);
        }
        const assistants: Array<{ id: string; name: string }> = text ? JSON.parse(text) : [];
        if (!Array.isArray(assistants) || assistants.length === 0) {
          setAgentId(null);
          setAgentName(null);
          return;
        }
        setAgentId(assistants[0].id);
        setAgentName(assistants[0].name);
      } catch (error) {
        console.error("Failed to load primary agent", error);
        setAgentError(
          error instanceof Error ? error.message : "Unable to load your agent. Calls will still be provisioned.",
        );
      } finally {
        setIsLoadingAgent(false);
      }
    };

    void loadPrimaryAgent();
  }, []);

  const toggleFeature = (feature: string) => {
    setSelectedFeatures((current) => {
      if (current.includes(feature)) {
        return current.filter((value) => value !== feature);
      }
      return [...current, feature];
    });
  };
  const fetchTelnyxNumbers = async (overrides?: FilterOverrides) => {
    setIsLoadingNumbers(true);
    setNumbersError(null);
    setAvailableNumbers([]);
    setSelectedNumberId("");

    try {
      const params = new URLSearchParams();

      const limitValue = normalizeLimit(limit);
      const effectiveCountry = overrides?.countryCode ?? countryCode;
      const effectiveLocality = overrides?.locality ?? locality;
      const effectiveAdministrativeArea = overrides?.administrativeArea ?? administrativeArea;
      const effectiveNdc = overrides?.nationalDestinationCode ?? nationalDestinationCode;
      const effectiveRateCenter = overrides?.rateCenter ?? rateCenter;

      const normalizedCountry = sanitizeCountryCode(effectiveCountry) || DEFAULT_COUNTRY_CODE;
      const sanitizedStartsWith = sanitizeVanity(numberSearch);
      const sanitizedContains = sanitizeVanity(numberContains);
      const sanitizedEndsWith = sanitizeVanity(numberEndsWith);
      const sanitizedLocality = effectiveLocality ? cleanLocality(sanitizeAlpha(effectiveLocality)) : "";
      const adminAlpha = effectiveAdministrativeArea ? sanitizeAlpha(effectiveAdministrativeArea).toUpperCase() : "";
      const sanitizedAdministrativeArea = adminAlpha;
      const sanitizedAreaCode = effectiveNdc ? sanitizeAreaCode(effectiveNdc) : "";
      const sanitizedRateCenterValue = sanitizedAreaCode ? "" : sanitizeRateCenter(effectiveRateCenter);
      const normalizedType = PHONE_NUMBER_TYPE_OPTIONS.find((option) => option.value === phoneNumberType)
        ? phoneNumberType
        : "";

      params.set("countryCode", normalizedCountry);
      params.set("limit", String(limitValue));
      params.set("pageSize", String(Math.min(Math.max(limitValue, 1), 50)));

      if (sanitizedStartsWith) {
        params.set("startsWith", sanitizedStartsWith);
      }
      if (sanitizedContains) {
        params.set("contains", sanitizedContains);
      }
      if (sanitizedEndsWith) {
        params.set("endsWith", sanitizedEndsWith);
      }
      if (sanitizedLocality) {
        params.set("locality", sanitizedLocality);
      }
      if (sanitizedAdministrativeArea) {
        params.set("administrativeArea", sanitizedAdministrativeArea);
      }
      if (sanitizedAreaCode) {
        params.set("nationalDestinationCode", sanitizedAreaCode);
      }
      if (sanitizedRateCenterValue) {
        params.set("rateCenter", sanitizedRateCenterValue);
      }
      if (normalizedType) {
        params.set("phoneNumberType", normalizedType);
      }
      selectedFeatures.forEach((feature) => params.append("features", feature));
      if (bestEffort) {
        params.set("bestEffort", "true");
      }
      if (quickship) {
        params.set("quickship", "true");
      }
      if (reservable) {
        params.set("reservable", "true");
      }
      if (excludeHeldNumbers) {
        params.set("excludeHeldNumbers", "true");
      }

      const response = await fetch(
        buildApiUrl(`/api/phone-numbers/available?${params.toString()}`)
      );
      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        const detail =
          payload && typeof payload === "object" && payload !== null && "error" in payload
            ? String((payload as { error: unknown }).error)
            : `Telnyx request failed (${response.status})`;
        throw new Error(detail);
      }

      const json = payload || {};
      const uiNumbers =
        json.numbers?.map((n: ApiNumber) => toUi(n, json.meta?.scope?.administrativeArea ?? null)) ?? [];
      setAvailableNumbers(uiNumbers);
    } catch (error) {
      console.error("Failed to fetch Telnyx numbers", error);
      setNumbersError(
        error instanceof Error ? error.message : "Unable to load Telnyx numbers right now."
      );
    } finally {
      setIsLoadingNumbers(false);
    }
  };
  const openNumberPicker = () => {
    setIsPickerOpen(true);
    setAssignStatus("idle");
    setSelectedAgent("");
    setLastAssignedAgent(null);
    setPurchaseError(null);
    void fetchTelnyxNumbers();
  };

  const handlePickerOpenChange = (open: boolean) => {
    setIsPickerOpen(open);
    if (!open) {
      setIsLoadingNumbers(false);
      setNumbersError(null);
    }
    setPurchaseError(null);
  };

  const handleConfirmNumberSelection = async () => {
    const selectedUi = availableNumbers.find((number) => number.id === selectedNumberId);
    if (!selectedUi) {
      return;
    }

    const previousStatus = provisioningStatus;
    setPurchaseError(null);
    setProvisioningError(null);
    setProvisioningStatus("submitting");

    try {
      const countryPayload = (selectedUi.isoCountry || countryCode || DEFAULT_COUNTRY_CODE).toUpperCase();
      const payloadBody: {
        e164: string;
        assistantId?: string;
        country?: string;
        administrativeArea?: string;
      } = {
        e164: selectedUi.e164,
        country: countryPayload,
      };

      if (selectedUi.administrativeArea) {
        payloadBody.administrativeArea = selectedUi.administrativeArea;
      }
      if (agentId) {
        payloadBody.assistantId = agentId;
      }

      const response = await fetch(buildApiUrl("/api/numbers/assign"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadBody),
      });

      const rawBody = await response.text();
      let payload: { provisioningId: string; status?: ProvisioningStatus; error?: string } | null = null;
      if (rawBody) {
        try {
          payload = JSON.parse(rawBody);
        } catch {
          payload = null;
        }
      }

      if (!response.ok || !payload?.provisioningId) {
        const message =
          (payload && typeof payload.error === "string" && payload.error) ||
          rawBody ||
          "Failed to buy this number. Try again in a moment.";
        throw new Error(message);
      }

      setProvisioningId(payload.provisioningId);
      setProvisioningStatus(payload.status ?? "ordering");
      setCreatedNumber({ ...selectedUi.raw });
      setAssignStatus("idle");
      setSelectedAgent("");
      setLastAssignedAgent(null);
      setIsPickerOpen(false);
      setSelectedNumberId("");
    } catch (error) {
      console.error("Failed to buy number", error);
      setProvisioningStatus(previousStatus);
      const message = error instanceof Error ? error.message : "Unable to buy this number right now.";
      setPurchaseError(message);
    }
  };
  const handleAssignNumber = async () => {
    if (!agentId || !createdNumber) {
      return;
    }
    setAssignStatus("assigning");

    try {
      await fetch(buildApiUrl("/api/numbers/provision"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assistantId: agentId,
          e164: createdNumber.phoneNumber,
        }),
      });
      setAssignStatus("assigned");
      setLastAssignedAgent(agentId);
    } catch (error) {
      console.error("Failed to assign number to agent", error);
      setAssignStatus("idle");
    }
  };

  const handleApplyFilters = () => {
    void fetchTelnyxNumbers();
  };

  const handleResetFilters = () => {
    setNumberSearch("TACO");
    setNumberContains("");
    setNumberEndsWith("");
    setLocality("");
    setAdministrativeArea("");
    setNationalDestinationCode("");
    setRateCenter("");
    setCountryCode(DEFAULT_COUNTRY_CODE);
    setPhoneNumberType("local");
    setLimit(DEFAULT_LIMIT);
    setSelectedFeatures([]);
    setBestEffort(false);
    setQuickship(false);
    setReservable(false);
    setExcludeHeldNumbers(false);
    setSelectedNumberId("");
    setAvailableNumbers([]);
    setNumbersError(null);

    void fetchTelnyxNumbers({
      countryCode: DEFAULT_COUNTRY_CODE,
      locality: "",
      administrativeArea: "",
      nationalDestinationCode: "",
      rateCenter: "",
    });
  };

  const applyRegionToFilters = (region: ResolvedRegion) => {
    let nextCountry = countryCode;
    let nextAdmin = administrativeArea;
    let nextLocality = locality;
    let nextNpa = nationalDestinationCode;
    let nextRateCenter = rateCenter;

    if (region.country) {
      const sanitizedCountry = sanitizeCountryCode(region.country);
      if (sanitizedCountry) {
        nextCountry = sanitizedCountry;
        setCountryCode(sanitizedCountry);
      }
    }

    if (region.adminArea) {
      nextAdmin = region.adminArea.toUpperCase();
      setAdministrativeArea(nextAdmin);
    } else {
      nextAdmin = "";
      setAdministrativeArea("");
    }

    if (region.cityHint) {
      nextLocality = region.cityHint;
      setLocality(region.cityHint);
    } else {
      nextLocality = "";
      setLocality("");
    }

    if (region.npaHint) {
      nextNpa = region.npaHint;
      setNationalDestinationCode(region.npaHint);
      nextRateCenter = "";
      setRateCenter("");
    } else {
      nextNpa = "";
      setNationalDestinationCode("");
    }

    void fetchTelnyxNumbers({
      countryCode: nextCountry,
      administrativeArea: nextAdmin,
      locality: nextLocality,
      nationalDestinationCode: nextNpa,
      rateCenter: nextRateCenter,
    });
  };

  const resolveRegionViaBackend = async (payload: CoarseLocation) => {
    setLocationStatus("resolving");
    setLocationError(null);
    try {
      const response = await fetch(buildApiUrl("/api/location/resolve"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "Location resolution failed");
      }

      const region = (await response.json()) as ResolvedRegion;
      setResolvedRegion(region);
      setLocationStatus("resolved");
      applyRegionToFilters(region);
    } catch (error) {
      console.error("Failed to resolve location", error);
      setLocationStatus("error");
      setLocationError(error instanceof Error ? error.message : "Unable to resolve location");
    }
  };

  const handlePostalSubmit = async () => {
    const trimmed = postalInput.toUpperCase().trim();
    if (!trimmed) {
      setLocationError("Enter a postal/ZIP code to continue.");
      setLocationStatus("error");
      return;
    }

    setCachedPostal(trimmed);
    setPostalInput(trimmed);
    await resolveRegionViaBackend({ method: "postal", value: trimmed });
  };

  const handleAutomaticLocation = async () => {
    setLocationStatus("resolving");
    setLocationError(null);

    try {
      const coarse = await getCoarseLocation();
      if (coarse.method === "postal" && coarse.value) {
        const normalized = String(coarse.value).toUpperCase().trim();
        setCachedPostal(normalized);
        setPostalInput(normalized);
      }

      await resolveRegionViaBackend(coarse);
    } catch (error) {
      console.error("Automatic location lookup failed", error);
      setLocationStatus("error");
      setLocationError("We couldn\'t detect your location. Try entering a postal or ZIP.");
    }
  };

  
  const resolveRegionRef = useRef(resolveRegionViaBackend);

  useEffect(() => {
    resolveRegionRef.current = resolveRegionViaBackend;
  }, [resolveRegionViaBackend]);

  useEffect(() => {
    if (resolvedRegion || locationStatus !== "idle") {
      return;
    }

    const cachedPostal = getCachedPostal();
    const payload: CoarseLocation = cachedPostal
      ? { method: "postal", value: cachedPostal }
      : { method: "ip" };

    void resolveRegionRef.current(payload);
  }, [resolvedRegion, locationStatus]);

  useEffect(() => {
    if (!provisioningId) {
      return;
    }
    if (provisioningStatus === "active" || provisioningStatus === "error") {
      return;
    }

    let isCancelled = false;
    let timeoutId: number | null = null;

    const poll = async () => {
      try {
        const response = await fetch(buildApiUrl(`/api/numbers/assign/${provisioningId}`));
        if (!response.ok) {
          throw new Error("Failed to refresh provisioning status");
        }
        const record = (await response.json()) as { status: ProvisioningStatus; error?: string | null };
        if (isCancelled) {
          return;
        }
        setProvisioningStatus(record.status);
        if (record.status === "error") {
          setProvisioningError(record.error ?? "Carrier rejected this purchase. Try a different number.");
          return;
        }
        if (record.status !== "active") {
          timeoutId = window.setTimeout(poll, 2000);
          return;
        }
        setProvisioningError(null);
      } catch (error) {
        if (isCancelled) {
          return;
        }
        setProvisioningError(
          error instanceof Error ? error.message : "Unable to refresh provisioning status yet.",
        );
        timeoutId = window.setTimeout(poll, 3000);
      }
    };

    void poll();

    return () => {
      isCancelled = true;
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [provisioningId, provisioningStatus]);
  const isAssigning = assignStatus === "assigning";
  const isAssigned = assignStatus === "assigned";
  const assignedAgentName = agentName;
  const createdNumberLabel = createdNumber?.phoneNumber ?? "";
  const isResolvingLocation = locationStatus === "resolving";
  const locationResolvedLabel = resolvedRegion
    ? regionLabel(
        resolvedRegion.cityHint ?? null,
        resolvedRegion.adminArea ?? null,
        resolvedRegion.country ?? null
      )
    : null;
  const isProvisioningInFlight =
    provisioningStatus === "submitting" || provisioningStatus === "ordering" || provisioningStatus === "ordered";
  const canAssignNumber = provisioningStatus === "active";
  const provisioningBadge = (() => {
    if (provisioningStatus === "error") {
      return (
        <Badge variant="destructive" className="w-fit gap-1 text-xs uppercase tracking-wide">
          <AlertTriangle className="h-3.5 w-3.5" /> Purchase failed
        </Badge>
      );
    }
    if (provisioningStatus === "active") {
      return (
        <Badge variant="secondary" className="w-fit gap-1 bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-3.5 w-3.5" /> Ready to assign
        </Badge>
      );
    }
    if (isProvisioningInFlight) {
      return (
        <Badge variant="outline" className="w-fit gap-1 text-xs uppercase tracking-wide">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Buying number
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="w-fit gap-1 text-xs uppercase tracking-wide">
        Number selected
      </Badge>
    );
  })();

  const isSubmittingPurchase = provisioningStatus === "submitting";

  return (
    <div className="w-full bg-background p-6">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Badge variant="secondary" className="w-fit bg-primary/10 text-primary">
            Call Management
          </Badge>
          <h1 className="text-3xl font-semibold leading-tight">
            Create a dedicated phone line for your AI agents
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Provision a new business number in seconds, then assign it to the agent or team who should answer first.
          </p>
        </div>

        <Card>
          <CardHeader className="space-y-1">
            <CardTitle>Provision a phone number</CardTitle>
            <CardDescription>
              Buying a number automatically handles carrier compliance. You can update routing rules at any time.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {!createdNumber ? (
              <div className="space-y-6">
                <div className="grid gap-4 rounded-lg border border-dashed border-primary/40 bg-primary/5 p-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start">
                  <div className="hidden rounded-md bg-primary/10 p-3 sm:flex sm:h-10 sm:w-10 sm:items-center sm:justify-center">
                    <Phone className="h-5 w-5 text-primary" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-base font-semibold">Create your first number</p>
                    <p className="text-sm text-muted-foreground">
                      Pick a region, buy a compliant business number, and get it ready for AI call routing.
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-4 rounded-lg border bg-background p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-2 sm:max-w-xs">
                    <p className="text-sm text-muted-foreground">
                      Search for a new number to assign to your agent.
                    </p>
                  </div>
                  <Button
                    size="lg"
                    className="w-full sm:w-auto"
                    onClick={openNumberPicker}
                    disabled={isLoadingNumbers}
                    type="button"
                  >
                    {isLoadingNumbers ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Fetching options
                      </>
                    ) : (
                      <>
                        <Plus className="mr-2 h-4 w-4" />
                        Browse available numbers
                      </>
                    )}
                  </Button>
                </div>

                <div className="space-y-3 rounded-lg border bg-muted/20 p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div className="flex w-full flex-col gap-2 sm:max-w-sm">
                      <Label htmlFor="postal-input">Postal / ZIP or city</Label>
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <Input
                          id="postal-input"
                          placeholder="e.g. V6B or 94105"
                          value={postalInput}
                          onChange={(event) => setPostalInput(event.target.value)}
                          onBlur={(event) => setPostalInput(event.target.value.toUpperCase())}
                          maxLength={16}
                        />
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={handlePostalSubmit}
                          disabled={isResolvingLocation || postalInput.trim().length === 0}
                        >
                          {isResolvingLocation ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Matching…
                            </>
                          ) : (
                            "Use postal"
                          )}
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        We only use this to suggest nearby area codes. You can change it any time.
                      </p>
                    </div>
                    {supportsGeolocation && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleAutomaticLocation}
                        disabled={isResolvingLocation}
                      >
                        {isResolvingLocation ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Locating…
                          </>
                        ) : (
                          "Use my location"
                        )}
                      </Button>
                    )}
                  </div>

                  {locationStatus === "resolved" && locationResolvedLabel && (
                    <div className="text-xs text-muted-foreground">
                      Matched region: {locationResolvedLabel}
                    </div>
                  )}

                  {locationStatus === "error" && locationError && (
                    <div className="text-xs text-destructive">{locationError}</div>
                  )}

                  {locationStatus === "resolving" && !supportsGeolocation && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Loader2 className="h-3 w-3 animate-spin" /> Matching a local region…
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-col gap-3 rounded-lg border bg-muted/30 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">New business line</p>
                    <p className="text-2xl font-semibold tracking-tight">{createdNumberLabel}</p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5" /> {createdNumber?.locality} · {createdNumber?.isoCountry}
                    </p>
                    {(createdNumber?.monthlyCost || createdNumber?.setupCost) && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {[createdNumber?.monthlyCost, createdNumber?.setupCost]
                          .filter(Boolean)
                          .join(" • ")}
                      </p>
                    )}
                  </div>
                  {provisioningBadge}
                </div>

                {provisioningError && (
                  <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                    {provisioningError}
                  </div>
                )}

                <Button
                  variant="outline"
                  className="h-8 w-fit gap-1 text-xs uppercase tracking-wide"
                  onClick={openNumberPicker}
                  disabled={isLoadingNumbers}
                  type="button"
                >
                  Change number
                </Button>

                <div className="space-y-5 rounded-lg border bg-background p-5 shadow-sm">
                  <div className="space-y-1">
                    <p className="flex items-center gap-2 text-base font-medium">
                      <UserRound className="h-4 w-4 text-primary" /> Assign to an agent
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Decide which agent—or fallback team—should handle the first ring for this number.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-[minmax(0,260px)_auto] sm:items-end">
                    <div className="space-y-2">
                      <Label htmlFor="assign-agent">Agent</Label>
                        <Select value={agentId ?? ""} onValueChange={() => {}}>
                        <SelectTrigger id="assign-agent" disabled>
                            <SelectValue placeholder={agentName ?? "No agent configured yet"} />
                          </SelectTrigger>
                          <SelectContent />
                        </Select>
                    </div>
                      <Button
                        className="w-full sm:w-auto"
                        onClick={handleAssignNumber}
                        disabled={!agentId || isAssigning || !canAssignNumber}
                        type="button"
                      >
                      {isAssigning ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Assigning
                        </>
                      ) : (
                        <>
                          <Phone className="mr-2 h-4 w-4" />
                          Assign number
                        </>
                      )}
                    </Button>
                  </div>

                  {isAssigned && assignedAgentName && (
                    <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>
                        Calls to {createdNumberLabel} will ring {assignedAgentName} first.
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>

          <CardFooter className="flex flex-col gap-4">
            <Separator />
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm font-medium">Verified caller ID</p>
                  <p className="text-sm text-muted-foreground">
                    Ensure customers see a trusted business number on every outbound call.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock3 className="mt-0.5 h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm font-medium">Smart routing</p>
                  <p className="text-sm text-muted-foreground">
                    Route after-hours or overflow calls to humans with flexible schedules.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Sparkles className="mt-0.5 h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm font-medium">AI-ready in minutes</p>
                  <p className="text-sm text-muted-foreground">
                    Launch voice agents as soon as your number is verified—no extra setup required.
                  </p>
                </div>
              </div>
            </div>
          </CardFooter>
        </Card>
      </div>
      <Dialog open={isPickerOpen} onOpenChange={handlePickerOpenChange}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Select a Telnyx number</DialogTitle>
            <DialogDescription>
              We&apos;ll request available numbers from Telnyx. Choose the line that best matches your routing strategy.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            <div className="space-y-4 rounded-lg border bg-muted/20 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium">Filters</p>
                  <p className="text-xs text-muted-foreground">
                    Combine vanity text, geography, and capabilities before buying a number.
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  type="button"
                  onClick={() => setShowAdvancedFilters((current) => !current)}
                >
                  {showAdvancedFilters ? "Hide advanced filters" : "Show advanced filters"}
                </Button>
              </div>

              {showAdvancedFilters && (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="contains">Contains</Label>
                      <Input
                        id="contains"
                        placeholder="e.g. AI"
                        value={numberContains}
                        onChange={(event) => setNumberContains(event.target.value)}
                        maxLength={10}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="endsWith">Ends with</Label>
                      <Input
                        id="endsWith"
                        placeholder="e.g. 9000"
                        value={numberEndsWith}
                        onChange={(event) => setNumberEndsWith(event.target.value)}
                        maxLength={10}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="locality">Locality</Label>
                      <Input
                        id="locality"
                        placeholder="e.g. Chicago"
                        value={locality}
                        onChange={(event) => setLocality(event.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="administrativeArea">State / administrative area</Label>
                      <Input
                        id="administrativeArea"
                        placeholder="e.g. IL"
                        value={administrativeArea}
                        onChange={(event) => setAdministrativeArea(event.target.value)}
                        maxLength={20}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ndc">Area code</Label>
                      <Input
                        id="ndc"
                        placeholder="e.g. 312"
                        value={nationalDestinationCode}
                        onChange={(event) => setNationalDestinationCode(event.target.value)}
                        inputMode="numeric"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="rateCenter">Rate center</Label>
                      <Input
                        id="rateCenter"
                        placeholder="e.g. Chicago Heights"
                        value={rateCenter}
                        onChange={(event) => setRateCenter(event.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="countryCode">Country code</Label>
                      <Input
                        id="countryCode"
                        placeholder="US"
                        value={countryCode}
                        onChange={(event) => setCountryCode(event.target.value)}
                        maxLength={4}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="limit">Max results</Label>
                      <Input
                        id="limit"
                        type="number"
                        min={1}
                        max={100}
                        value={limit}
                        onChange={(event) => setLimit(event.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="numberType">Number type</Label>
                      <Select value={phoneNumberType} onValueChange={setPhoneNumberType}>
                        <SelectTrigger id="numberType">
                          <SelectValue placeholder="Any" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">Any</SelectItem>
                          {PHONE_NUMBER_TYPE_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                      Capabilities
                    </Label>
                    <div className="flex flex-wrap gap-2">
                      {featureOptions.map((feature) => {
                        const isSelected = selectedFeatures.includes(feature.value);
                        return (
                          <Button
                            key={feature.value}
                            type="button"
                            variant={isSelected ? "default" : "outline"}
                            className={isSelected ? "bg-primary text-primary-foreground" : ""}
                            onClick={() => toggleFeature(feature.value)}
                            size="sm"
                          >
                            {feature.label}
                          </Button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      {
                        label: "Best effort",
                        description: "Include numbers outside the strict filter if supply is low.",
                        checked: bestEffort,
                        onCheckedChange: setBestEffort,
                      },
                      {
                        label: "Quickship",
                        description: "Prioritise numbers that can be activated immediately.",
                        checked: quickship,
                        onCheckedChange: setQuickship,
                      },
                      {
                        label: "Reservable",
                        description: "Only show numbers that Telnyx allows you to reserve.",
                        checked: reservable,
                        onCheckedChange: setReservable,
                      },
                      {
                        label: "Exclude held",
                        description: "Skip numbers currently on hold in your account.",
                        checked: excludeHeldNumbers,
                        onCheckedChange: setExcludeHeldNumbers,
                      },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center justify-between gap-3 rounded-md border bg-background p-3"
                      >
                        <div>
                          <p className="text-sm font-medium">{item.label}</p>
                          <p className="text-xs text-muted-foreground">{item.description}</p>
                        </div>
                        <Switch checked={item.checked} onCheckedChange={item.onCheckedChange} />
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap justify-end gap-2">
                    <Button variant="outline" type="button" onClick={handleResetFilters}>
                      Reset filters
                    </Button>
                    <Button type="button" onClick={handleApplyFilters} disabled={isLoadingNumbers}>
                      Apply filters
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {numbersError ? (
              <div className="space-y-4">
                <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {numbersError}
                </div>
                <Button
                  variant="secondary"
                  type="button"
                  onClick={() => {
                    void fetchTelnyxNumbers();
                  }}
                >
                  Try again
                </Button>
              </div>
            ) : isLoadingNumbers ? (
              <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">
                <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Fetching inventory...
              </div>
            ) : availableNumbers.length === 0 ? (
              <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                No numbers are currently available. Adjust the filters and try again shortly.
              </div>
            ) : (
              <ScrollArea className="h-[300px] rounded-md border p-4">
                <RadioGroup value={selectedNumberId} onValueChange={setSelectedNumberId} className="space-y-3">
                  {availableNumbers.map((n) => (
                    <label
                      key={n.id}
                      className="flex cursor-pointer items-start gap-4 rounded-lg border bg-background p-4 transition-colors hover:bg-muted"
                    >
                      <RadioGroupItem value={n.id} className="mt-1" />
                      <div className="flex flex-1 flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <p className="text-lg font-semibold tracking-tight">{n.displayNumber}</p>
                          {n.capsLine && (
                            <Badge variant="secondary" className="bg-primary/10 text-primary">
                              {n.capsLine}
                            </Badge>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> {n.region}
                          </span>
                          {/* remove ISO if you want a cleaner look */}
                        </div>

                        {n.priceLine && (
                          <div className="mt-2 text-xs font-medium text-muted-foreground">{n.priceLine}</div>
                        )}
                      </div>
                    </label>
                  ))}
                </RadioGroup>
              </ScrollArea>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPickerOpen(false)} type="button">
              Cancel
            </Button>
            <Button
              onClick={() => {
                void handleConfirmNumberSelection();
              }}
              disabled={!selectedNumberId || isLoadingNumbers || isSubmittingPurchase}
              type="button"
            >
              {isSubmittingPurchase ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Buying number
                </>
              ) : (
                "Buy number"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CallManagement;
















