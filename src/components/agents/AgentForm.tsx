import React from "react";
import {
  AgentDraft,
  VoiceGender,
  VOICE_GENDER_PRESETS,
  LLM_PROVIDERS,
  LLM_MODELS,
} from "@/types/agent";

const VOICE_GENDER_OPTIONS: Array<{ value: VoiceGender; label: string }> = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "neutral", label: "Neutral" },
];

interface AgentFormProps {
  draft: AgentDraft;
  onDraftChange: (next: AgentDraft) => void;
  onSubmit?: () => void;
  submitLabel?: string;
  isSubmitting?: boolean;
  onCancel?: () => void;
  cancelLabel?: string;
  showCancel?: boolean;
  heading?: React.ReactNode;
  description?: React.ReactNode;
  errorMessage?: string | null;
}

const AgentForm: React.FC<AgentFormProps> = ({
  draft,
  onDraftChange,
  onSubmit,
  submitLabel = "Save",
  isSubmitting = false,
  onCancel,
  cancelLabel = "Cancel",
  showCancel = Boolean(onCancel),
  heading = "Configure your agent",
  description = "Provide the core details that shape how your voice agent behaves.",
  errorMessage,
}) => {
  const updateDraft = (updater: (prev: AgentDraft) => AgentDraft) => {
    onDraftChange(updater(draft));
  };

  const updateBehavior = (patch: Partial<AgentDraft["behavior"]>) => {
    updateDraft((prev) => ({
      ...prev,
      behavior: { ...prev.behavior, ...patch },
    }));
  };

  const updateFallback = (key: "didntUnderstand" | "cantHelp", value: string) => {
    updateDraft((prev) => ({
      ...prev,
      behavior: {
        ...prev.behavior,
        fallbackResponses: {
          ...prev.behavior.fallbackResponses,
          [key]: value,
        },
      },
    }));
  };

  const handleGenderChange = (value: VoiceGender) => {
    updateDraft((prev) => {
      if (value === "neutral") {
        return {
          ...prev,
          voice: { ...prev.voice, gender: value },
        };
      }
      const preset = VOICE_GENDER_PRESETS[value];
      return {
        ...prev,
        voice: {
          provider: preset.provider,
          voiceId: preset.voiceId,
          gender: value,
        },
      };
    });
  };

  return (
    <div className="config-card">
      <div className="config-card-header">
        <h3 className="config-card-title">{heading}</h3>
        <p className="config-card-description">{description}</p>
      </div>
      <div className="config-card-content space-y-8">
        {errorMessage && (
          <div className="alert alert-destructive">
            {errorMessage}
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="agent-name" className="form-label">Name</label>
            <input
              id="agent-name"
              value={draft.name}
              onChange={(event) =>
                updateDraft((prev) => ({
                  ...prev,
                  name: event.target.value,
                }))
              }
              placeholder="Voice agent name"
              className="form-input"
            />
          </div>
          <div>
            <label htmlFor="agent-knowledge-base" className="form-label">Knowledge Base ID</label>
            <input
              id="agent-knowledge-base"
              value={draft.llm.knowledgeBaseId ?? ""}
              onChange={(event) =>
                updateDraft((prev) => ({
                  ...prev,
                  llm: { ...prev.llm, knowledgeBaseId: event.target.value },
                }))
              }
              placeholder="Optional knowledge base"
              className="form-input"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Leave blank to detach the assistant from any knowledge base.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label htmlFor="agent-system-prompt" className="form-label">System Prompt</label>
            <textarea
              id="agent-system-prompt"
              value={draft.systemPrompt}
              onChange={(event) =>
                updateDraft((prev) => ({
                  ...prev,
                  systemPrompt: event.target.value,
                }))
              }
              placeholder="Describe how the agent should behave"
              className="form-textarea"
            />
          </div>
          <div className="rounded-md border border-dashed border-muted-foreground/40 bg-muted/10 p-3 text-xs text-muted-foreground">
            <p>
              This content becomes the <code>role: "system"</code> message for the underlying LLM.
              Keep it concise but explicit about tone, guardrails, and required caller info.
            </p>
          </div>
        </div>

        <div>
          <label htmlFor="agent-first-message" className="form-label">First Message</label>
          <textarea
            id="agent-first-message"
            value={draft.behavior.firstMessage}
            onChange={(event) =>
              updateBehavior({ firstMessage: event.target.value })
            }
            placeholder="Welcome message the caller hears first"
            className="form-textarea"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="form-label">LLM Provider</label>
            <select
              value={draft.llm.provider}
              onChange={(event) =>
                updateDraft((prev) => ({
                  ...prev,
                  llm: { ...prev.llm, provider: event.target.value },
                }))
              }
              className="form-select"
            >
              {LLM_PROVIDERS.map((provider) => (
                <option key={provider.value} value={provider.value}>
                  {provider.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label">Model</label>
            <select
              value={draft.llm.model}
              onChange={(event) =>
                updateDraft((prev) => ({
                  ...prev,
                  llm: { ...prev.llm, model: event.target.value },
                }))
              }
              className="form-select"
            >
              {LLM_MODELS.map((model) => (
                <option key={model.value} value={model.value}>
                  {model.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2 rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <label className="form-label">Barge-in</label>
              <input
                type="checkbox"
                checked={draft.behavior.bargeIn}
                onChange={(event) => updateBehavior({ bargeIn: event.target.checked })}
                className="form-switch"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Allow callers to interrupt the agent mid-sentence.
            </p>
          </div>
          <div className="space-y-2 rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <label className="form-label">Confirmation prompts</label>
              <input
                type="checkbox"
                checked={draft.behavior.confirmationPrompts}
                onChange={(event) => updateBehavior({ confirmationPrompts: event.target.checked })}
                className="form-switch"
              />
            </div>
            <p className="text-xs text-muted-foreground">Double-check key info like names or numbers.</p>
          </div>
          <div className="space-y-2 rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <label className="form-label">Human handoff</label>
              <input
                type="checkbox"
                checked={draft.behavior.humanHandoffDetection}
                onChange={(event) => updateBehavior({ humanHandoffDetection: event.target.checked })}
                className="form-switch"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Enable detection phrases like "talk to a person" and forward the call.
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label htmlFor="agent-max-silence" className="form-label">Max silence (ms)</label>
            <input
              id="agent-max-silence"
              type="number"
              min={500}
              step={100}
              value={draft.behavior.maxSilenceMs}
              onChange={(event) =>
                updateBehavior({ maxSilenceMs: Number(event.target.value) || 0 })
              }
              className="form-input"
            />
          </div>
          <div>
            <label htmlFor="agent-response-speed" className="form-label">Response speed (0.5 - 2)</label>
            <input
              id="agent-response-speed"
              type="number"
              min={0.5}
              max={2}
              step={0.1}
              value={draft.behavior.responseSpeed}
              onChange={(event) =>
                updateBehavior({ responseSpeed: Number(event.target.value) || 1 })
              }
              className="form-input"
            />
          </div>
          <div>
            <label htmlFor="agent-transfer-number" className="form-label">Transfer number</label>
            <input
              id="agent-transfer-number"
              value={draft.behavior.transferNumber}
              onChange={(event) => updateBehavior({ transferNumber: event.target.value })}
              placeholder="+1 (555) 555-5555"
              disabled={!draft.behavior.humanHandoffDetection}
              className="form-input"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Only used when human handoff detection is enabled.
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="fallback-didnt-understand" className="form-label">Fallback: didn't understand</label>
            <textarea
              id="fallback-didnt-understand"
              value={draft.behavior.fallbackResponses.didntUnderstand}
              onChange={(event) => updateFallback("didntUnderstand", event.target.value)}
              className="form-textarea"
            />
          </div>
          <div>
            <label htmlFor="fallback-cant-help" className="form-label">Fallback: can't help</label>
            <textarea
              id="fallback-cant-help"
              value={draft.behavior.fallbackResponses.cantHelp}
              onChange={(event) => updateFallback("cantHelp", event.target.value)}
              className="form-textarea"
            />
          </div>
        </div>

        <div className="config-card bg-zinc-50/50 border-0 p-8 shadow-inner">
          <div className="flex flex-col gap-2 mb-6">
            <h3 className="text-lg font-semibold text-zinc-900">Voice preset</h3>
            <p className="text-sm text-zinc-500 max-w-2xl">
              This workspace runs a single agent, so the preset ties directly to the onboarding assistant. Female maps to Nova, Male maps to Echo, Neutral keeps your current selection.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="agent-voice-gender" className="form-label">Voice Gender</label>
              <select value={draft.voice.gender} onChange={(event) => handleGenderChange(event.target.value as VoiceGender)} className="form-select bg-white">
                {VOICE_GENDER_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs text-zinc-400">
                Selecting a gender automatically keeps the assistant in sync with the onboarding flow.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:justify-end">
          {showCancel && onCancel && (
            <button type="button" onClick={onCancel} disabled={isSubmitting} className="btn-pill btn-pill-secondary">
              {cancelLabel}
            </button>
          )}
          <button type="button" onClick={onSubmit} disabled={isSubmitting} className="btn-pill btn-pill-primary">
            {isSubmitting ? "Saving" : submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AgentForm;

