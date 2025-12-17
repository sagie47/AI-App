import React from "react";
import { RefreshCcw } from "lucide-react";
import { Button } from "../ui/button";
import { GooglePlaceResult } from "./GooglePlacesSearchInput";

interface ScrapedContentStepProps {
  selectedPlace: GooglePlaceResult | null;
  websiteUrl: string;
  scrapedContent: string | null;
  isLoading?: boolean;
  onBack: () => void;
  onRetry?: () => void;
  onCreate?: () => void;
  isCreating?: boolean;
  createLabel?: string;
  generatedPrompt?: string | null;
  isPromptLoading?: boolean;
  promptError?: string | null;
  onRetryPrompt?: () => void;
}

const ScrapedContentStep = ({
  selectedPlace,
  websiteUrl,
  scrapedContent,
  isLoading = false,
  onBack,
  onRetry,
  onCreate,
  isCreating = false,
  createLabel = "Create agent",
  generatedPrompt,
  isPromptLoading = false,
  promptError,
  onRetryPrompt,
}: ScrapedContentStepProps) => {
  const hasWebsite = Boolean(websiteUrl.trim());
  const websiteLabel = hasWebsite
    ? websiteUrl
    : selectedPlace?.googleMapsUrl ?? "Business listing URL pending";

  return (
    <div className="config-card animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="config-card-header">
        <h3 className="config-card-title">Review business details</h3>
        <p className="config-card-description">
          Confirm the listing details we will use to personalise greetings, qualify callers, and surface key information.
        </p>
      </div>
      <div className="config-card-content gap-8">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50/50 p-6">
            <p className="font-medium text-zinc-500 uppercase tracking-wider text-xs mb-3">Business selected</p>
            {selectedPlace ? (
              <div className="space-y-1">
                <p className="font-semibold text-lg text-zinc-900">{selectedPlace.name}</p>
                <p className="text-zinc-500">{selectedPlace.address}</p>
              </div>
            ) : (
              <p className="text-zinc-500">
                Return to the previous step to choose a business listing.
              </p>
            )}
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50/50 p-6">
            <p className="font-medium text-zinc-500 uppercase tracking-wider text-xs mb-3">Website source</p>
            <p className="text-zinc-500 mb-2">
              {hasWebsite
                ? "We will scrape this URL to build the agent knowledge base."
                : "No website provided. We'll rely on the Google listing until you add one."}
            </p>
            <p className="truncate text-zinc-900 font-medium" title={websiteLabel}>
              {websiteLabel}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <p className="font-medium text-zinc-900">Business overview preview</p>
          <div className="h-64 overflow-y-auto rounded-2xl border border-zinc-200 bg-zinc-50/30 p-6">
            {isLoading ? (
              <div className="space-y-4 animate-pulse">
                <div className="h-4 bg-zinc-200 rounded w-3/4" />
                <div className="h-4 bg-zinc-200 rounded w-2/3" />
                <div className="h-4 bg-zinc-200 rounded w-4/5" />
                <div className="h-4 bg-zinc-200 rounded w-1/2" />
              </div>
            ) : scrapedContent ? (
              <pre className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-600 font-sans">
                {scrapedContent}
              </pre>
            ) : (
              <div className="grid h-full place-items-center text-center text-zinc-500">
                <p>
                  Website content will appear here once the scraping service is connected. Use the button below to retry after the integration is ready.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <p className="font-medium text-zinc-900">Suggested system prompt</p>
          <div className="h-48 overflow-y-auto rounded-2xl border border-zinc-200 bg-zinc-50/30 p-6">
            {isPromptLoading ? (
              <div className="space-y-4 animate-pulse">
                <div className="h-4 bg-zinc-200 rounded w-4/5" />
                <div className="h-4 bg-zinc-200 rounded w-3/5" />
                <div className="h-4 bg-zinc-200 rounded w-2/3" />
                <div className="h-4 bg-zinc-200 rounded w-1/2" />
              </div>
            ) : generatedPrompt ? (
              <pre className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-600 font-sans">
                {generatedPrompt}
              </pre>
            ) : promptError ? (
              <div className="flex flex-col gap-3 text-sm text-red-600">
                <p>{promptError}</p>
                {onRetryPrompt && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onRetryPrompt}
                    className="w-fit"
                    disabled={isPromptLoading}
                  >
                    Retry prompt build
                  </Button>
                )}
              </div>
            ) : (
              <p className="text-sm text-zinc-500">
                We'll crawl your site to craft a system prompt so the agent sounds on-brand.
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between pt-4 border-t border-zinc-100">
          <button
            onClick={onBack}
            className="px-8 py-4 bg-white border border-zinc-200 text-zinc-900 rounded-full font-medium text-lg hover:bg-zinc-50 transition-all active:scale-95"
          >
            Back
          </button>

          <div className="flex flex-col gap-3 sm:flex-row">
            {onRetry && (
              <button
                type="button"
                className="px-6 py-4 bg-zinc-100 text-zinc-900 rounded-full font-medium text-lg hover:bg-zinc-200 transition-all active:scale-95 flex items-center justify-center gap-2"
                disabled={isLoading}
                onClick={onRetry}
              >
                <RefreshCcw className="h-5 w-5" />
                Retry fetch
              </button>
            )}
            {onCreate && (
              <button
                type="button"
                className="px-8 py-4 bg-zinc-900 text-white rounded-full font-medium text-lg hover:bg-black transition-all hover:scale-105 active:scale-95 shadow-xl shadow-zinc-900/20 disabled:opacity-50 disabled:pointer-events-none"
                disabled={isLoading || isCreating}
                onClick={onCreate}
              >
                {isCreating ? "Creating..." : createLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScrapedContentStep;
