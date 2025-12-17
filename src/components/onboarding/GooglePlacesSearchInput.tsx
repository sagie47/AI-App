import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Building2, Loader2, MapPin, Search, X } from "lucide-react";
import { Input } from "../ui/input";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { buildApiUrl } from "@/lib/api";

export interface GooglePlaceResult {
  placeId: string;
  name: string;
  address: string;
  description: string;
  website?: string;
  googleMapsUrl?: string;
}

type PlacePrediction = {
  placeId: string;
  mainText: string;
  secondaryText?: string;
  description: string;
  website?: string;
  googleMapsUrl?: string;
};

interface GooglePlacesSearchInputProps {
  query: string;
  onQueryChange: (value: string) => void;
  onPlaceSelected: (place: GooglePlaceResult) => void;
  disabled?: boolean;
  selectedPlace?: GooglePlaceResult | null;
  placeholder?: string;
  helperText?: string;
  onClearSelection?: () => void;
}

const mapPredictionToPlace = (p: PlacePrediction): GooglePlaceResult => ({
  placeId: p.placeId,
  name: p.mainText,
  address: p.secondaryText || p.description,
  description: p.description,
  website: p.website,
  googleMapsUrl: p.googleMapsUrl,
});

const GooglePlacesSearchInput = ({
  query,
  onQueryChange,
  onPlaceSelected,
  disabled = false,
  selectedPlace,
  placeholder = "Search for your business",
  helperText = "Search Google Places to find your business listing.",
  onClearSelection,
}: GooglePlacesSearchInputProps) => {
  const [predictions, setPredictions] = useState<PlacePrediction[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<number | null>(null);

  const searchUrl = useMemo(() => buildApiUrl("/api/places/search"), []);
  const detailBase = useMemo(() => buildApiUrl("/api/places"), []);

  const fetchPredictions = useCallback(
    async (term: string) => {
      if (!term.trim()) {
        setPredictions([]);
        setShowSuggestions(false);
        setError(null);
        return;
      }

      if (abortRef.current) {
        abortRef.current.abort();
      }

      const controller = new AbortController();
      abortRef.current = controller;

      setIsFetching(true);
      setError(null);

      try {
        const url = new URL(searchUrl);
        url.searchParams.set("query", term);
        const resp = await fetch(url.toString(), { signal: controller.signal });
        const text = await resp.text();
        if (!resp.ok) {
          throw new Error(text || `Search failed (${resp.status})`);
        }
        const json = text ? JSON.parse(text) : {};
        const mapped =
          Array.isArray(json.places) && json.places.length
            ? json.places.map(
                (p: any): PlacePrediction | null =>
                  p?.placeId && p?.mainText
                    ? {
                        placeId: p.placeId,
                        mainText: p.mainText,
                        secondaryText: p.secondaryText || undefined,
                        description:
                          p.description || [p.mainText, p.secondaryText].filter(Boolean).join(" • "),
                        website: p.website,
                        googleMapsUrl: p.googleMapsUrl,
                      }
                    : null,
              ).filter((p: any): p is PlacePrediction => Boolean(p))
            : [];
        setPredictions(mapped);
        setShowSuggestions(mapped.length > 0);
      } catch (err) {
        if ((err as any)?.name === "AbortError") return;
        console.error("Places search failed", err);
        setError(err instanceof Error ? err.message : "Unable to search places right now.");
        setPredictions([]);
        setShowSuggestions(false);
      } finally {
        setIsFetching(false);
      }
    },
    [searchUrl],
  );

  useEffect(() => {
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
    }
    debounceRef.current = window.setTimeout(() => {
      fetchPredictions(query);
    }, 250);

    return () => {
      if (debounceRef.current) {
        window.clearTimeout(debounceRef.current);
      }
    };
  }, [fetchPredictions, query]);

  const fetchDetailsIfNeeded = useCallback(
    async (place: PlacePrediction) => {
      if (place.website && place.googleMapsUrl) {
        return mapPredictionToPlace(place);
      }

      try {
        const encodedId = encodeURIComponent(place.placeId);
        const resp = await fetch(`${detailBase}/${encodedId}`);
        const text = await resp.text();
        if (!resp.ok) {
          throw new Error(text || `Details failed (${resp.status})`);
        }
        const json = text ? JSON.parse(text) : {};
        return {
          placeId: json.placeId ?? place.placeId,
          name: json.name ?? place.mainText,
          address: json.address ?? place.secondaryText ?? place.description,
          description: place.description,
          website: json.website ?? place.website,
          googleMapsUrl: json.googleMapsUrl ?? place.googleMapsUrl,
        } as GooglePlaceResult;
      } catch (err) {
        console.error("Places details failed, falling back to selection", err);
        return mapPredictionToPlace(place);
      }
    },
    [detailBase],
  );

  const handleSelectPrediction = useCallback(
    async (prediction: PlacePrediction) => {
      const place = await fetchDetailsIfNeeded(prediction);
      onPlaceSelected(place);
      onQueryChange(place.description || prediction.description);
      setShowSuggestions(false);
    },
    [fetchDetailsIfNeeded, onPlaceSelected, onQueryChange],
  );

  const isInputDisabled = disabled;

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={placeholder}
          disabled={isInputDisabled}
          onFocus={() => {
            if (predictions.length) {
              setShowSuggestions(true);
            }
          }}
          onBlur={() => {
            window.setTimeout(() => setShowSuggestions(false), 200);
          }}
          className={cn("pl-9 form-input h-auto", selectedPlace ? "pr-20" : "pr-3")}
          autoComplete="off"
        />
        {selectedPlace && onClearSelection && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground"
            onClick={() => {
              onClearSelection();
              onQueryChange("");
              setPredictions([]);
              setShowSuggestions(false);
              setError(null);
            }}
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Clear selection</span>
          </Button>
        )}
        {showSuggestions && predictions.length > 0 && (
          <Card className="absolute left-0 right-0 top-full z-20 mt-2 border border-zinc-200 shadow-xl rounded-xl overflow-hidden">
            <ul className="divide-y divide-zinc-100">
              {predictions.map((prediction) => (
                <li key={prediction.placeId}>
                  <button
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => handleSelectPrediction(prediction)}
                    className="flex w-full items-start gap-3 p-4 text-left hover:bg-zinc-50 transition-colors"
                  >
                    <div className="mt-1">
                      <MapPin className="h-4 w-4 text-zinc-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-zinc-900">{prediction.mainText}</p>
                      {prediction.secondaryText && (
                        <p className="text-xs text-zinc-500">{prediction.secondaryText}</p>
                      )}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>

      {isFetching && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-3 w-3 animate-spin" />
          Searching businesses...
        </div>
      )}

      {error && <p className="text-xs text-destructive">{error}</p>}

      {helperText && !error && <p className="text-xs text-muted-foreground">{helperText}</p>}

      {selectedPlace && (
        <div className="rounded-lg border bg-muted/40 p-3 text-sm">
          <div className="flex items-start gap-3">
            <Building2 className="mt-0.5 h-4 w-4 text-muted-foreground" />
            <div className="space-y-1">
              <p className="font-medium">{selectedPlace.name}</p>
              <p className="text-xs text-muted-foreground">{selectedPlace.address}</p>
              {selectedPlace.website && (
                <p className="text-xs text-muted-foreground">
                  Website: <span className="text-primary break-all">{selectedPlace.website}</span>
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GooglePlacesSearchInput;
