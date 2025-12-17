import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";
import OnboardingStepper from "./OnboardingStepper";
import WebsiteUrlStep from "./WebsiteUrlStep";
import ScrapedContentStep from "./ScrapedContentStep";
import PhoneNumberStep from "./PhoneNumberStep";
import AgentForm from "../agents/AgentForm";
import { AgentDraft, AssistantDTO } from "@/types/agent";
import {
  createEmptyDraft,
  draftToCreatePayload,
  ensureFallbacks,
} from "@/lib/agent-utils";
import { buildApiUrl } from "@/lib/api";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { GooglePlaceResult } from "./GooglePlacesSearchInput";

type ConfigurationMode = "auto" | "manual" | null;

type CreationSuccess = {
  name: string;
  phoneNumberE164?: string | null;
  phoneNumberDisplay?: string | null;
};

type ModelConfigFacts = {
  name?: string | null;
  description?: string | null;
  services?: string[];
  serviceAreas?: string[];
  pricing?: string[];
  hours?: string[];
  phones?: string[];
  emails?: string[];
  faq?: Array<{ question: string; answer: string }>;
  booking?: string | null;
  addresses?: string[];
};

type ModelConfigResponse = {
  systemPrompt?: string | null;
  summary?: string | null;
  facts?: ModelConfigFacts;
  error?: string;
};
const Onboarding = () => {
  const { getToken } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<ConfigurationMode>(null);
  const [currentStep, setCurrentStep] = useState(1);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPlace, setSelectedPlace] = useState<GooglePlaceResult | null>(null);
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [scrapedContent, setScrapedContent] = useState<string | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [autoError, setAutoError] = useState<string | null>(null);
  const [autoSubmitting, setAutoSubmitting] = useState(false);
  const [autoModelPrompt, setAutoModelPrompt] = useState<string | null>(null);
  const [isModelPromptLoading, setIsModelPromptLoading] = useState(false);
  const [modelPromptError, setModelPromptError] = useState<string | null>(null);
  const [lastModelConfigUrl, setLastModelConfigUrl] = useState<string | null>(null);

  const [manualDraft, setManualDraft] = useState<AgentDraft>(() => createEmptyDraft());
  const [manualSubmitting, setManualSubmitting] = useState(false);
  const [manualError, setManualError] = useState<string | null>(null);

  const [creationSuccess, setCreationSuccess] = useState<CreationSuccess | null>(null);
  const [createdAgentName, setCreatedAgentName] = useState<string | null>(null);
  const [createdAgentId, setCreatedAgentId] = useState<string | null>(null);
  const [hasExistingAgent, setHasExistingAgent] = useState(false);
  const [isCheckingExisting, setIsCheckingExisting] = useState(true);
  const [checkError, setCheckError] = useState<string | null>(null);

  const steps = useMemo(() => {
    const detailStep =
      mode === "manual"
        ? {
            title: "Manual Setup",
            description: "Enter the agent details yourself.",
          }
        : {
            title: "Business Details",
            description: "Search for your business to prefill details.",
          };

    return [
      {
        title: "Configuration Method",
        description: "Choose how you want to set up your agent.",
      },
      detailStep,
      {
        title: "Review & Create",
        description:
          mode === "manual"
            ? "Confirm your agent details and create your assistant."
            : "Confirm the information we'll use to configure your agent.",
      },
      {
        title: "Phone Number",
        description: "Choose a phone number for your agent.",
      },
    ];
  }, [mode]);

  const generateModelConfig = useCallback(
    async (targetUrl: string, options: { force?: boolean } = {}) => {
      const normalized = targetUrl.trim();
      if (!normalized) {
        return;
      }
      if (!options.force && normalized === lastModelConfigUrl && autoModelPrompt && !modelPromptError) {
        return;
      }
      setModelPromptError(null);
      setAutoModelPrompt(null);
      setIsModelPromptLoading(true);
      setLastModelConfigUrl(normalized);
      try {
        const token = await getToken();
        const response = await fetch(buildApiUrl("/api/assistants/model-config/from-url"), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ url: normalized }),
        });
        const payload = await response.json().catch(() => undefined);
        if (!response.ok) {
          const message = typeof payload?.error === "string"
            ? payload.error
            : "Unable to build model configuration from that site.";
          throw new Error(message);
        }
        setAutoModelPrompt(typeof payload?.systemPrompt === "string" ? payload.systemPrompt : null);
      } catch (error) {
        setAutoModelPrompt(null);
        setModelPromptError(
          error instanceof Error ? error.message : "We couldn't build a model configuration yet.",
        );
      } finally {
        setIsModelPromptLoading(false);
      }
    },
    [autoModelPrompt, lastModelConfigUrl, modelPromptError],
  );

  const buildPreviewFromModelConfig = (
    payload: ModelConfigResponse,
    options: { website: string; place?: GooglePlaceResult | null }
  ): string => {
    const lines: string[] = [];
    const facts = payload.facts ?? {};
    const { place, website } = options;

    const businessName = place?.name ?? facts.name ?? null;
    if (businessName) {
      lines.push(`Business: ${businessName}`);
    }

    const address = place?.address ?? facts.addresses?.[0] ?? null;
    if (address) {
      lines.push(`Address: ${address}`);
    }

    if (website) {
      lines.push(`Website: ${website}`);
    }

    const summary = (payload.summary ?? "").trim() || (facts.description ?? "").trim();
    if (summary) {
      lines.push(summary);
    }

    const addListSection = (label: string, values?: string[], limit = 5) => {
      if (!values || values.length === 0) {
        return;
      }
      const filtered = values.filter((value) => Boolean(value && value.trim()));
      if (!filtered.length) {
        return;
      }
      lines.push(`${label}:`);
      filtered.slice(0, limit).forEach((value) => {
        lines.push(`- ${value}`);
      });
    };

    addListSection("Services", facts.services);
    addListSection("Service areas", facts.serviceAreas);
    addListSection("Pricing", facts.pricing, 3);
    addListSection("Business hours", facts.hours, 7);

    if (facts.booking) {
      lines.push(`Booking: ${facts.booking}`);
    }

    const contacts = [...(facts.phones ?? []), ...(facts.emails ?? [])].filter(Boolean);
    if (contacts.length) {
      lines.push("Contact details:");
      contacts.slice(0, 3).forEach((entry) => lines.push(`- ${entry}`));
    }

    const faqEntries = facts.faq ?? [];
    if (faqEntries.length) {
      lines.push("FAQ highlights:");
      faqEntries.slice(0, 2).forEach((entry) => {
        if (entry.question) {
          lines.push(`Q: ${entry.question}`);
        }
        if (entry.answer) {
          lines.push(`A: ${entry.answer}`);
        }
      });
    }

    if (!lines.length) {
      lines.push(
        "We were unable to extract content from this site yet. Try retrying once the integration is ready."
      );
    }

    return lines.join("\n\n");
  };

  const previewScrapedContent = useCallback(
    async ({
      website,
      place,
    }: {
      website: string;
      place?: GooglePlaceResult | null;
    }): Promise<{ preview: string; prompt: string | null; url: string }> => {
      const normalized = website.trim();
      if (!normalized) {
        throw new Error("A valid website URL is required to build a preview.");
      }

      const token = await getToken();
      const response = await fetch(buildApiUrl("/api/assistants/model-config/from-url"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ url: normalized }),
      });
      const payload = (await response.json().catch(() => undefined)) as ModelConfigResponse | undefined;
      if (!response.ok || !payload) {
        const message = typeof payload?.error === "string" ? payload.error : "Unable to scrape that site right now.";
        throw new Error(message);
      }

      const preview = buildPreviewFromModelConfig(payload, { website: normalized, place });
      const prompt = typeof payload.systemPrompt === "string" && payload.systemPrompt.trim().length > 0
        ? payload.systemPrompt
        : null;

      return { preview, prompt, url: normalized };
    },
    [],
  );

  const deriveWebsiteTarget = (place: GooglePlaceResult | null, manualWebsite: string) => {
    const cleanManual = manualWebsite.trim();
    if (cleanManual) return cleanManual;
    if (place?.website) return place.website;
    if (place?.googleMapsUrl) return place.googleMapsUrl;
    return place?.description ?? "";
  };

  const fetchExistingAgent = useCallback(async () => {
    setIsCheckingExisting(true);
    setCheckError(null);
    try {
      const token = await getToken();
      const response = await fetch(buildApiUrl("/api/assistants"), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `Failed to load agent information (${response.status})`);
      }
      const payload: AssistantDTO[] = await response.json();
      setHasExistingAgent(Array.isArray(payload) && payload.length > 0);
    } catch (error) {
      console.error("Failed to check existing agents", error);
      setCheckError(
        error instanceof Error ? error.message : "Unable to check agent status right now.",
      );
    } finally {
      setIsCheckingExisting(false);
    }
  }, []);

  useEffect(() => {
    fetchExistingAgent();
  }, [fetchExistingAgent]);

  const resetToModeSelection = () => {
    setMode(null);
    setCurrentStep(1);
    setAutoError(null);
    setManualError(null);
  };

  const handleSubmitUrl = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAutoError(null);

    const trimmedWebsite = websiteUrl.trim();
    if (!selectedPlace && !trimmedWebsite) {
      setAutoError("Provide a website or pick your business to continue.");
      return;
    }

    const targetWebsite = deriveWebsiteTarget(selectedPlace, websiteUrl);
    if (!targetWebsite) {
      setAutoError("Provide a website or select a business with a public listing.");
      return;
    }

    setIsPreviewLoading(true);
    setScrapedContent(null);
    setModelPromptError(null);
    setIsModelPromptLoading(false);

    try {
      const result = await previewScrapedContent({
        website: targetWebsite,
        place: selectedPlace,
      });
      setScrapedContent(result.preview);
      setWebsiteUrl(targetWebsite);
      setAutoModelPrompt(result.prompt);
      setLastModelConfigUrl(result.url);
      setCurrentStep(3);
    } catch (error) {
      setScrapedContent(null);
      setAutoModelPrompt(null);
      setLastModelConfigUrl(null);
      setAutoError(
        error instanceof Error
          ? error.message
          : "We could not load a preview. Try again shortly.",
      );
    } finally {
      setIsPreviewLoading(false);
    }
  };

  const handleRetryPreview = async () => {
    const trimmedWebsite = websiteUrl.trim();

    if (!selectedPlace && !trimmedWebsite) {
      setAutoError("Provide a website before retrying.");
      setCurrentStep(2);
      return;
    }

    const targetWebsite = deriveWebsiteTarget(selectedPlace, websiteUrl);
    if (!targetWebsite) {
      setAutoError(
        selectedPlace
          ? "Provide a website or select a business with a public listing."
          : "Provide a website before retrying.",
      );
      setCurrentStep(2);
      return;
    }

    setAutoError(null);
    setIsPreviewLoading(true);
    setModelPromptError(null);
    setIsModelPromptLoading(false);

    try {
      const result = await previewScrapedContent({
        website: targetWebsite,
        place: selectedPlace,
      });
      setScrapedContent(result.preview);
      setAutoModelPrompt(result.prompt);
      setLastModelConfigUrl(result.url);
    } catch (error) {
      setScrapedContent(null);
      setAutoModelPrompt(null);
      setLastModelConfigUrl(null);
      setAutoError(
        error instanceof Error
          ? error.message
          : "We could not refresh the preview. Try again soon.",
      );
    } finally {
      setIsPreviewLoading(false);
    }
  };

  const buildAutoDraft = (): AgentDraft => {
    const draft = createEmptyDraft();
    const businessName = selectedPlace?.name?.trim() || "Voice Agent";
    const addressLine = selectedPlace?.address ? `Location: ${selectedPlace.address}` : "";
    const websiteLine = websiteUrl ? `Website: ${websiteUrl}` : "";
    const businessSummary = scrapedContent ?? "Key business information is pending.";
    const contextLines = [
      `You are the AI voice agent for ${businessName}.`,
      addressLine,
      websiteLine,
      "Use the following context to answer callers confidently:",
      businessSummary,
      "Always offer to connect the caller with a human teammate when you cannot fulfil a request.",
    ].filter(Boolean);

    const promptFromCrawler = autoModelPrompt?.trim();
    const resolvedPrompt = promptFromCrawler && promptFromCrawler.length > 20
      ? promptFromCrawler
      : contextLines.join("\n\n");

    return ensureFallbacks({
      ...draft,
      name: businessName,
      systemPrompt: resolvedPrompt,
      behavior: {
        ...draft.behavior,
        firstMessage: `Hi, thanks for calling ${businessName}! How can I help you today?`,
      },
    });
  };

  const createAgentFromDraft = async (draft: AgentDraft) => {
    const token = await getToken();
    const payload = draftToCreatePayload(ensureFallbacks(draft));
    const response = await fetch(buildApiUrl("/api/assistants/simple"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || "Failed to create agent");
    }
    const createdAgent = await response.json();
    return createdAgent;
  };

  const handleCreateAutoAgent = async () => {
    setAutoError(null);
    const trimmedWebsite = websiteUrl.trim();
    if (!selectedPlace && !trimmedWebsite) {
      setAutoError("Provide a website or pick your business before creating your agent.");
      setCurrentStep(2);
      return;
    }

    if (!scrapedContent) {
      setAutoError("Preview the content before creating your agent.");
      return;
    }

    setAutoSubmitting(true);
    try {
      const draft = buildAutoDraft();
      const createdAgent = await createAgentFromDraft(draft);
      setCreatedAgentName(draft.name);
      setCreatedAgentId(createdAgent.id);
      setCurrentStep(4); // Move to phone number step
    } catch (error) {
      setAutoError(error instanceof Error ? error.message : "We couldn't create your agent just yet.");
    } finally {
      setAutoSubmitting(false);
    }
  };

  const handleCreateManualAgent = async () => {
    setManualError(null);
    if (!manualDraft.name.trim()) {
      setManualError("Give your agent a name before saving.");
      return;
    }

    setManualSubmitting(true);
    try {
      await createAgentFromDraft(manualDraft);
      setCreationSuccess({ name: manualDraft.name.trim() });
    } catch (error) {
      setManualError(
        error instanceof Error ? error.message : "We couldn't create your agent just yet.",
      );
    } finally {
      setManualSubmitting(false);
    }
  };

  const handleModeSelect = (nextMode: Exclude<ConfigurationMode, null>) => {
    setMode(nextMode);
    setCreationSuccess(null);
    setCurrentStep(2);
    setAutoError(null);
    setManualError(null);
    setAutoModelPrompt(null);
    setModelPromptError(null);
    setLastModelConfigUrl(null);
    setIsModelPromptLoading(false);
};

  const handleStartOver = () => {
    setCreationSuccess(null);
    setManualDraft(createEmptyDraft());
    setManualError(null);
    setManualSubmitting(false);
    setAutoError(null);
    setAutoSubmitting(false);
    setSearchQuery("");
    setSelectedPlace(null);
    setWebsiteUrl("");
    setScrapedContent(null);
    setAutoModelPrompt(null);
    setModelPromptError(null);
    setLastModelConfigUrl(null);
    setIsModelPromptLoading(false);
    setMode(null);
    setCurrentStep(1);
    setHasExistingAgent(false);
    setIsCheckingExisting(false);
    setCheckError(null);
  };

  if (isCheckingExisting) {
    return (
      <div className="flex-1 overflow-y-auto bg-background p-6">
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
          <div className="config-card">
            <div className="config-card-header">
              <h3 className="config-card-title">Checking your setup</h3>
              <p className="config-card-description">We are verifying whether you already have a configured agent.</p>
            </div>
            <div className="config-card-content">
              <div className="h-24 animate-pulse rounded-2xl bg-zinc-100" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (creationSuccess) {
    return (
      <div className="flex-1 overflow-y-auto bg-background p-6">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
          <div className="config-card border-green-200 bg-green-50/30">
            <div className="config-card-header flex flex-col gap-4">
              <div className="h-16 w-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <div>
                <h3 className="config-card-title text-green-900">Your agent is ready</h3>
                <p className="config-card-description text-green-700/80">
                  {creationSuccess.name} has been created. Head over to the configuration page to fine-tune the behaviour, scripts, and voice.
                </p>
                {creationSuccess.phoneNumberDisplay && (
                  <div className="mt-3 rounded-2xl border border-green-200 bg-white/70 px-4 py-3 text-sm text-green-800 shadow-sm">
                    Agent phone number saved:{" "}
                    <span className="font-semibold text-green-900">{creationSuccess.phoneNumberDisplay}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="config-card-content sm:flex-row">
              <button
                onClick={() => navigate("/dashboard/ai-config")}
                className="px-8 py-4 bg-zinc-900 text-white rounded-full font-medium text-lg hover:bg-black transition-all hover:scale-105 active:scale-95 shadow-xl shadow-zinc-900/20"
              >
                Open agent configuration
              </button>
              <button
                onClick={handleStartOver}
                className="px-8 py-4 bg-white border border-zinc-200 text-zinc-900 rounded-full font-medium text-lg hover:bg-zinc-50 transition-all active:scale-95"
              >
                Restart onboarding
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (hasExistingAgent && mode === null) {
    return (
      <div className="flex-1 overflow-y-auto bg-background p-6">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
          {checkError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>We had trouble checking your agent</AlertTitle>
              <AlertDescription>{checkError}</AlertDescription>
            </Alert>
          )}
          <div className="config-card">
            <div className="config-card-header">
              <h3 className="config-card-title">Agent already configured</h3>
              <p className="config-card-description">
                You currently have an active voice agent. You can adjust its prompts, voice, and settings from the configuration page.
              </p>
            </div>
            <div className="config-card-content sm:flex-row">
              <button
                onClick={() => navigate("/dashboard/ai-config")}
                className="px-8 py-4 bg-zinc-900 text-white rounded-full font-medium text-lg hover:bg-black transition-all hover:scale-105 active:scale-95 shadow-xl shadow-zinc-900/20"
              >
                Manage agent
              </button>
              <button
                onClick={handleStartOver}
                className="px-8 py-4 bg-white border border-zinc-200 text-zinc-900 rounded-full font-medium text-lg hover:bg-zinc-50 transition-all active:scale-95"
              >
                Restart onboarding
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-gradient-page p-6 md:p-10 min-h-full">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-10">
        <div className="mb-4">
          <h1 className="section-heading-xl text-3xl md:text-4xl mb-4">Onboarding</h1>
          <p className="section-body-lg text-lg mb-0 mx-0 max-w-full text-left">
            Follow the guided steps to get your voice agent ready with the most accurate information about your business.
          </p>
        </div>

        {checkError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>We had trouble checking your agent</AlertTitle>
            <AlertDescription>{checkError}</AlertDescription>
          </Alert>
        )}

        <OnboardingStepper currentStep={currentStep} steps={steps} />

        {mode === null && (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="config-card flex flex-col hover:-translate-y-1 transition-transform duration-300">
              <div className="config-card-header">
                <h3 className="config-card-title">Auto configure</h3>
                <p className="config-card-description">
                  Paste your business URL or pick your Google listing and we'll scaffold the agent for you.
                </p>
              </div>
              <div className="config-card-content mt-auto">
                <button
                  onClick={() => handleModeSelect("auto")}
                  className="px-8 py-4 bg-zinc-900 text-white rounded-full font-medium text-lg hover:bg-black transition-all hover:scale-105 active:scale-95 shadow-xl shadow-zinc-900/20 w-full"
                >
                  Start with auto configuration
                </button>
              </div>
            </div>
            <div className="config-card flex flex-col hover:-translate-y-1 transition-transform duration-300">
              <div className="config-card-header">
                <h3 className="config-card-title">Manual setup</h3>
                <p className="config-card-description">
                  Enter the prompts, messaging, and voice selections yourself for complete control.
                </p>
              </div>
              <div className="config-card-content mt-auto">
                <button
                  onClick={() => handleModeSelect("manual")}
                  className="px-8 py-4 bg-white border border-zinc-200 text-zinc-900 rounded-full font-medium text-lg hover:bg-zinc-50 transition-all active:scale-95 w-full"
                >
                  Configure manually
                </button>
              </div>
            </div>
          </div>
        )}

        {mode === "auto" && currentStep === 2 && (
          <WebsiteUrlStep
            searchQuery={searchQuery}
            onSearchQueryChange={(value) => {
              setSearchQuery(value);
              if (selectedPlace && value !== selectedPlace.description) {
                setSelectedPlace(null);
              }
            }}
            selectedPlace={selectedPlace}
            onPlaceSelected={(place) => {
              setSelectedPlace(place);
              setSearchQuery(place.description);
              if (place.website) {
                setWebsiteUrl(place.website);
              }
              setAutoModelPrompt(null);
              setModelPromptError(null);
              setLastModelConfigUrl(null);
            }}
            onClearSelectedPlace={() => {
              setSelectedPlace(null);
              setWebsiteUrl("");
              setAutoModelPrompt(null);
              setModelPromptError(null);
              setLastModelConfigUrl(null);
              setIsModelPromptLoading(false);
            }}
            websiteUrl={websiteUrl}
            onWebsiteUrlChange={(value) => {
              setWebsiteUrl(value);
              setAutoModelPrompt(null);
              setModelPromptError(null);
              setLastModelConfigUrl(null);
              setIsModelPromptLoading(false);
            }}
            onSubmit={handleSubmitUrl}
            isLoading={isPreviewLoading}
            errorMessage={autoError}
          />
        )}

        {mode === "auto" && currentStep === 3 && (
          <ScrapedContentStep
            selectedPlace={selectedPlace}
            websiteUrl={websiteUrl}
            scrapedContent={scrapedContent}
            generatedPrompt={autoModelPrompt}
            isPromptLoading={isModelPromptLoading}
            promptError={modelPromptError}
            isLoading={isPreviewLoading}
            onBack={() => {
              setAutoError(null);
              setCurrentStep(2);
            }}
            onRetry={handleRetryPreview}
            onCreate={handleCreateAutoAgent}
            isCreating={autoSubmitting}
            createLabel="Create my agent"
            onRetryPrompt={() => {
              if (websiteUrl.trim()) {
                void generateModelConfig(websiteUrl, { force: true });
              }
            }}
          />
        )}

        {mode === "auto" && currentStep === 4 && (
            <PhoneNumberStep
              agentId={createdAgentId}
              onBack={() => setCurrentStep(3)}
              onNext={(purchase) => {
                setCreationSuccess({
                  name: createdAgentName || "Voice Agent",
                  phoneNumberE164: purchase.e164,
                  phoneNumberDisplay: purchase.display,
                });
              }}
            />
        )}

        {mode === "manual" && currentStep === 2 && (
          <AgentForm
            draft={manualDraft}
            onDraftChange={setManualDraft}
            onSubmit={handleCreateManualAgent}
            submitLabel="Create agent"
            isSubmitting={manualSubmitting}
            onCancel={resetToModeSelection}
            cancelLabel="Back"
            showCancel
            heading="Manual configuration"
            description="Fill in the same details you would normally provide when creating an agent."
            errorMessage={manualError}
          />
        )}
      </div>
    </div>
  );
};

export default Onboarding;
