import React from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import GooglePlacesSearchInput, { GooglePlaceResult } from "./GooglePlacesSearchInput";

interface WebsiteUrlStepProps {
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  selectedPlace: GooglePlaceResult | null;
  onPlaceSelected: (place: GooglePlaceResult) => void;
  onClearSelectedPlace: () => void;
  websiteUrl: string;
  onWebsiteUrlChange: (value: string) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  isLoading?: boolean;
  errorMessage?: string | null;
}

const WebsiteUrlStep = ({
  searchQuery,
  onSearchQueryChange,
  selectedPlace,
  onPlaceSelected,
  onClearSelectedPlace,
  websiteUrl,
  onWebsiteUrlChange,
  onSubmit,
  isLoading = false,
  errorMessage,
}: WebsiteUrlStepProps) => {
  const trimmedWebsite = websiteUrl.trim();
  const canSubmit = Boolean(selectedPlace) || Boolean(trimmedWebsite);
  const helperText =
    "Use Google Places to locate your business listing. We will pull the published information.";

  return (
    <div className="config-card animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="config-card-header">
        <h3 className="config-card-title">Find your business</h3>
        <p className="config-card-description">
          Search Google Places to locate your business listing. We will use this information to personalise your agent.
        </p>
      </div>
      <div className="config-card-content">
        <form className="flex flex-col gap-6" onSubmit={onSubmit}>
          <div className="space-y-6">
            <div className="space-y-3">
              <Label htmlFor="business-search" className="form-label">Business search</Label>
              <GooglePlacesSearchInput
                query={searchQuery}
                onQueryChange={onSearchQueryChange}
                onPlaceSelected={onPlaceSelected}
                selectedPlace={selectedPlace ?? undefined}
                placeholder="Start typing your business name"
                helperText={helperText}
                onClearSelection={onClearSelectedPlace}
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="website-url" className="form-label">Website URL (optional)</Label>
              <Input
                id="website-url"
                placeholder="https://yourbusiness.com"
                value={websiteUrl}
                onChange={(event) => onWebsiteUrlChange(event.target.value)}
                inputMode="url"
                autoComplete="url"
                className="form-input h-auto"
              />
              <p className="text-sm text-zinc-500">
                We'll use the website when available. Otherwise the Google listing will help us build your agent.
              </p>
              {errorMessage && <p className="text-sm font-medium text-red-500 bg-red-50 p-3 rounded-lg border border-red-100">{errorMessage}</p>}
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={isLoading || !canSubmit}
              className="px-8 py-4 bg-zinc-900 text-white rounded-full font-medium text-lg hover:bg-black transition-all hover:scale-105 active:scale-95 shadow-xl shadow-zinc-900/20 disabled:opacity-50 disabled:pointer-events-none"
            >
              {isLoading ? "Processing..." : "Next Step"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WebsiteUrlStep;
