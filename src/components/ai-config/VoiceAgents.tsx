import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Vapi from "@vapi-ai/web";
import { AlertCircle, ArrowRight, CheckCircle2, RefreshCcw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";
import AgentForm from "../agents/AgentForm";
import { AgentDraft, AssistantDTO, cloneAgentDraft } from "@/types/agent";
import {
  assistantDtoToDraft,
  draftToUpdatePayload,
  ensureFallbacks,
} from "@/lib/agent-utils";
import { buildApiUrl } from "@/lib/api";
import { Skeleton } from "../ui/skeleton";

const VoiceAgents = () => {
  const { getToken } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [agentId, setAgentId] = useState<string | null>(null);
  const [draft, setDraft] = useState<AgentDraft | null>(null);
  const [baselineDraft, setBaselineDraft] = useState<AgentDraft | null>(null);
  const [existingMessages, setExistingMessages] = useState<
    { role: string; content: string }[] | undefined
  >(undefined);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [testError, setTestError] = useState<string | null>(null);
  const vapiPublicKey = useMemo(
    () => (import.meta.env.VITE_VAPI_PUBLIC_KEY ?? "").trim(),
    [],
  );
  const hasVapiKey = Boolean(vapiPublicKey);
  const vapiRef = useRef<Vapi | null>(null);

  const hasChanges = useMemo(() => {
    if (!draft || !baselineDraft) {
      return false;
    }
    return JSON.stringify(draft) !== JSON.stringify(baselineDraft);
  }, [draft, baselineDraft]);

  const loadAgent = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const token = await getToken();
      const listResponse = await fetch(buildApiUrl("/api/assistants"), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!listResponse.ok) {
        const text = await listResponse.text();
        throw new Error(text || `Failed to load assistants (${listResponse.status})`);
      }
      const assistants: AssistantDTO[] = await listResponse.json();
      if (!Array.isArray(assistants) || assistants.length === 0) {
        setAgentId(null);
        setDraft(null);
        setBaselineDraft(null);
        setExistingMessages(undefined);
        setIsTesting(false);
        setTestError(null);
        return;
      }

      const primary = assistants[0];
      const id = primary.id ?? "";
      if (!id) {
        throw new Error("Assistant response did not include an id");
      }

      const detailResponse = await fetch(buildApiUrl(`/api/assistants/${id}`), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!detailResponse.ok) {
        const text = await detailResponse.text();
        throw new Error(text || `Failed to load assistant (${detailResponse.status})`);
      }

      const detail: AssistantDTO = await detailResponse.json();
      const dtoDraft = assistantDtoToDraft(detail);
      setAgentId(id);
      setDraft(cloneAgentDraft(dtoDraft));
      setBaselineDraft(cloneAgentDraft(dtoDraft));
      setExistingMessages(detail.model?.messages);
      setTestError(null);
      setIsTesting(false);
    } catch (err) {
      console.error("Failed to load agent", err);
      setError(err instanceof Error ? err.message : "Unable to load agent configuration");
      setAgentId(null);
      setDraft(null);
      setBaselineDraft(null);
      setExistingMessages(undefined);
      setIsTesting(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    setSaveMessage(null);
    loadAgent();
  }, [loadAgent]);

  useEffect(() => {
    if (!hasVapiKey) {
      return;
    }
    const client = new Vapi(vapiPublicKey);
    vapiRef.current = client;

    const handleCallStart = () => setIsTesting(true);
    const handleCallEnd = () => setIsTesting(false);
    const handleCallError = (event: any) => {
      setTestError(event?.message ?? "Test call encountered an error.");
      setIsTesting(false);
    };

    client.on("call-start", handleCallStart);
    client.on("call-end", handleCallEnd);
    client.on("error", handleCallError);

    return () => {
      client.off("call-start", handleCallStart);
      client.off("call-end", handleCallEnd);
      client.off("error", handleCallError);
      try {
        void client.stop();
      } catch {
        // ignore cleanup errors
      }
      vapiRef.current = null;
      setIsTesting(false);
    };
  }, [hasVapiKey, vapiPublicKey]);

  const handleSave = async () => {
    if (!draft || !agentId) {
      return;
    }
    if (!draft.name.trim()) {
      setError("Give your agent a name before saving.");
      return;
    }

    setIsSaving(true);
    setError(null);
    setSaveMessage(null);

    try {
      const token = await getToken();
      const draftForSave = ensureFallbacks({ ...draft, id: agentId });
      const payload = draftToUpdatePayload(draftForSave, { existingMessages });
      const response = await fetch(buildApiUrl(`/api/assistants/${agentId}`), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `Failed to update agent (${response.status})`);
      }
      setBaselineDraft(cloneAgentDraft(draftForSave));
      setDraft(cloneAgentDraft(draftForSave));
      if (payload.model?.messages) {
        setExistingMessages(payload.model.messages);
      }
      setSaveMessage("Agent settings saved.");
    } catch (err) {
      console.error("Failed to update agent", err);
      setError(err instanceof Error ? err.message : "Unable to update agent");
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    if (baselineDraft) {
      setDraft(cloneAgentDraft(baselineDraft));
      setError(null);
      setSaveMessage(null);
    }
  };

  const handleStartTest = async () => {
    if (!agentId) {
      setTestError("Save your agent before testing.");
      return;
    }
    if (!hasVapiKey) {
      setTestError("Add your Vapi public key to enable live testing.");
      return;
    }
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setTestError("This browser does not support audio capture for testing.");
      return;
    }

    setTestError(null);
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!vapiRef.current) {
        vapiRef.current = new Vapi(vapiPublicKey);
      }
      await vapiRef.current.start(agentId, {
        firstMessageMode: "assistant-speaks-first",
      });
      setIsTesting(true);
    } catch (err) {
      setIsTesting(false);
      setTestError(err instanceof Error ? err.message : "Unable to start test call.");
    }
  };

  const handleStopTest = async () => {
    if (!vapiRef.current) {
      setIsTesting(false);
      return;
    }
    try {
      await vapiRef.current.stop();
    } catch (err) {
      console.error("Failed to stop test call", err);
    } finally {
      setIsTesting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="config-card">
          <div className="config-card-header">
            <h3 className="config-card-title">Voice agent</h3>
            <p className="config-card-description">Loading your agent configuration.</p>
          </div>
          <div className="config-card-content">
            <Skeleton className="h-10 w-1/2" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!agentId || !draft) {
    return (
      <div className="space-y-6">
        {error && (
          <div className="alert alert-destructive">
            <AlertCircle className="h-4 w-4" />
            <div>
              <h4 className="font-bold">Something went wrong</h4>
              <p>{error}</p>
            </div>
          </div>
        )}
        <div className="config-card">
          <div className="config-card-header">
            <h3 className="config-card-title">No agent configured yet</h3>
            <p className="config-card-description">
              Complete the onboarding flow to create your first voice agent, then return here to customise it.
            </p>
          </div>
          <div className="config-card-content sm:flex-row">
            <button onClick={() => navigate("/dashboard/onboarding")} className="btn-pill btn-pill-primary">Go to onboarding</button>
            <button onClick={loadAgent} className="btn-pill btn-pill-secondary">
              <RefreshCcw className="mr-2 h-4 w-4" />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12 max-w-5xl mx-auto py-10 min-h-screen">
      {error && (
        <div className="alert alert-destructive">
          <AlertCircle className="h-4 w-4" />
          <div>
            <h4 className="font-bold">Something went wrong</h4>
            <p>{error}</p>
          </div>
        </div>
      )}
      {testError && (
        <div className="alert alert-destructive">
          <AlertCircle className="h-4 w-4" />
          <div>
            <h4 className="font-bold">Test call issue</h4>
            <p>{testError}</p>
          </div>
        </div>
      )}
      {saveMessage && (
        <div className="alert">
          <CheckCircle2 className="h-4 w-4 text-primary" />
          <div>
            <h4 className="font-bold">Changes saved</h4>
            <p>{saveMessage}</p>
          </div>
        </div>
      )}

      <section>
        <div className="mb-8">
          <h2 className="section-heading-xl text-3xl md:text-4xl mb-4">Agent Configuration</h2>
          <p className="section-body-lg text-lg mb-0 mx-0 max-w-full text-left">
            Customize how your AI assistant interacts with callers.
          </p>
        </div>

        <AgentForm
          draft={draft}
          onDraftChange={setDraft}
          onSubmit={handleSave}
          submitLabel="Save Changes"
          isSubmitting={isSaving}
          onCancel={hasChanges ? handleReset : undefined}
          cancelLabel="Discard"
          showCancel={hasChanges}
          heading=""
          description=""
          errorMessage={null}
        />
      </section>

      <div className="config-card">
        <div className="config-card-header">
          <h3 className="config-card-title">Live test</h3>
          <p className="config-card-description">
            Start a browser call to experience how the agent greets and responds to callers.
          </p>
        </div>
        <div className="config-card-content sm:flex-row sm:items-center sm:justify-between">
          <button
            onClick={isTesting ? handleStopTest : handleStartTest}
            disabled={(!agentId && !isTesting) || isSaving || (!hasVapiKey && !isTesting)}
            className={`btn-pill ${isTesting ? 'btn-pill-destructive' : 'btn-pill-secondary'} sm:w-auto`}
          >
            {isTesting ? "Stop live test" : "Test agent"}
          </button>
          <p className="text-sm text-muted-foreground">
            {hasVapiKey
              ? "Requires microphone access. Use headphones to avoid feedback."
              : "Add VITE_VAPI_PUBLIC_KEY to enable browser-based testing."}
          </p>
        </div>
      </div>

      <div className="config-card">
        <div className="config-card-header">
          <h3 className="config-card-title">Need to create a new agent?</h3>
          <p className="config-card-description">
            This workspace currently supports a single agent. Restart the onboarding flow if you want to rebuild it from scratch.
          </p>
        </div>
        <div className="config-card-content sm:flex-row">
          <button
            onClick={() => navigate("/dashboard/onboarding")}
            className="btn-pill btn-pill-secondary inline-flex items-center gap-2"
          >
            Restart onboarding
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={loadAgent}
            className="btn-pill btn-pill-secondary inline-flex items-center gap-2"
          >
            <RefreshCcw className="h-4 w-4" />
            Refresh agent data
          </button>
        </div>
      </div>
    </div>
  );
};

export default VoiceAgents;
