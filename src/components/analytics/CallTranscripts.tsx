import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import CallRecording from "./CallRecording";

const todayIso = () => new Date().toISOString().slice(0, 10);
const isoNDaysAgo = (days: number) => new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);

const TEXT_LINE_BREAK_PATTERNS = [/\r\n/g, /\r/g, /\\r\\n/g, /\\n/g, /\\r/g];

const sanitizeText = (value?: string | null) => {
  if (!value) return "";
  let normalized = value;
  for (const pattern of TEXT_LINE_BREAK_PATTERNS) {
    normalized = normalized.replace(pattern, "\n");
  }
  return normalized
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trim();
};

const formatDateTime = (value?: string | null) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  });
};

const formatDuration = (seconds?: number | null) => {
  if (seconds === null || seconds === undefined) return "-";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins <= 0) return `${secs}s`;
  return `${mins}m ${secs.toString().padStart(2, "0")}s`;
};

const formatSecondsFromStart = (seconds?: number | null) => {
  if (seconds === null || seconds === undefined) return null;
  const mins = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const secs = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${mins}:${secs}`;
};

type CallSummary = {
  id: string;
  assistantId: string | null;
  type: string | null;
  status: string | null;
  startedAt: string | null;
  endedAt: string | null;
  durationSeconds: number | null;
  customerNumber: string | null;
  endedReason: string | null;
  costUsd: number | null;
  recordingMono: string | null;
  recordingStereo: string | null;
  recordingVideo: string | null;
  recordingUrl: string | null;
  summary: string | null;
};

type TranscriptEntry = {
  id: string;
  role: string;
  message: string;
  time: number | null;
  secondsFromStart: number | null;
  source: string | null;
};

type CallDetail = CallSummary & {
  transcript: TranscriptEntry[];
  analysisSummary: string | null;
};

const CallTranscripts: React.FC = () => {
  const { getToken } = useAuth();
  const [from, setFrom] = useState(() => isoNDaysAgo(7));
  const [to, setTo] = useState(() => todayIso());
  const [calls, setCalls] = useState<CallSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [detail, setDetail] = useState<CallDetail | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const canRefresh = from <= to && !loading;

  const loadCalls = async () => {
    if (from > to) {
      setError("From date must be before To date");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const token = await getToken();
      const params = new URLSearchParams({ from, to, limit: "25" });
      const response = await fetch(`/api/metrics/calls/history?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `Failed to load calls (${response.status})`);
      }
      const payload = await response.json();
      const list = Array.isArray(payload?.calls) ? payload.calls : [];
      setCalls(
        list.map((call: CallSummary) => ({
          ...call,
          summary: sanitizeText(call.summary),
        })),
      );
    } catch (err) {
      console.error("Failed to load call history", err);
      setError(err instanceof Error ? err.message : "Unable to load calls right now.");
      setCalls([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCalls();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCall = async (id: string) => {
    setSelectedId(id);
    setDetailOpen(true);
    setDetail(null);
    setDetailError(null);
    setDetailLoading(true);
    try {
      const token = await getToken();
      const response = await fetch(`/api/metrics/calls/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `Failed to load call (${response.status})`);
      }
      const payload = (await response.json()) as CallDetail;
      const transcript = Array.isArray(payload.transcript) ? payload.transcript : [];
      payload.analysisSummary = sanitizeText(payload.analysisSummary);
      payload.summary = sanitizeText(payload.summary);
      payload.transcript = transcript.map((entry) => ({
        ...entry,
        message: sanitizeText(entry.message),
      }));
      setDetail(payload);
    } catch (err) {
      console.error("Failed to load call detail", err);
      setDetailError(err instanceof Error ? err.message : "Unable to load transcript right now.");
    } finally {
      setDetailLoading(false);
    }
  };

  const clearDetail = () => {
    setDetailOpen(false);
    setDetail(null);
    setDetailError(null);
    setDetailLoading(false);
    setSelectedId(null);
  };

  const transcriptDisplay = useMemo(() => {
    if (!detail?.transcript?.length) {
      return <p className="text-sm text-muted-foreground">No transcript available for this call.</p>;
    }
    return (
      <ScrollArea className="h-96">
        <div className="space-y-4 pr-4">
          {detail.transcript.map((entry) => (
            <div key={entry.id} className="rounded border p-3">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-medium text-primary">{entry.role}</span>
                {formatSecondsFromStart(entry.secondsFromStart) && (
                  <span>{formatSecondsFromStart(entry.secondsFromStart)}</span>
                )}
              </div>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-secondary-foreground">{entry.message}</p>
            </div>
          ))}
        </div>
      </ScrollArea>
    );
  }, [detail]);

  return (
    <>
      <div className="bg-white rounded-3xl border border-slate-200/60 shadow-sm h-full flex flex-col overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-slate-50/30">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 mb-1">Recent Transcripts</h3>
            <p className="text-sm text-slate-500 max-w-lg">
              Review conversation details and outcomes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-white rounded-xl p-1.5 border border-slate-200 shadow-sm">
              <input
                id="transcripts-from"
                type="date"
                className="bg-transparent border-0 text-xs font-semibold text-slate-600 focus:ring-0 cursor-pointer outline-none"
                value={from}
                max={to}
                onChange={(event) => setFrom(event.target.value)}
              />
              <span className="text-slate-300 text-[10px] uppercase font-bold tracking-wider">to</span>
              <input
                id="transcripts-to"
                type="date"
                className="bg-transparent border-0 text-xs font-semibold text-slate-600 focus:ring-0 cursor-pointer outline-none"
                value={to}
                min={from}
                onChange={(event) => setTo(event.target.value)}
              />
            </div>
            <button
              onClick={loadCalls}
              disabled={!canRefresh}
              className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:text-slate-900 hover:border-slate-300 transition-all shadow-sm active:scale-95 disabled:opacity-50"
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-0">
          {error && <div className="m-6 p-4 rounded-xl bg-red-50 text-red-600 border border-red-100 text-sm font-medium">{error}</div>}

          {!error && calls.length === 0 && !loading && (
            <div className="flex flex-col items-center justify-center h-64 text-center p-8">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-slate-300">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
              </div>
              <p className="text-slate-900 font-medium">No calls found</p>
              <p className="text-sm text-slate-500 mt-1">Try adjusting the date range.</p>
            </div>
          )}

          {calls.length > 0 && (
            <div className="min-w-full inline-block align-middle">
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50/50 sticky top-0 z-10 backdrop-blur-sm">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">Started</th>
                    <th scope="col" className="px-6 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">Status</th>
                    <th scope="col" className="px-6 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">Duration</th>
                    <th scope="col" className="px-6 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">Customer</th>
                    <th scope="col" className="px-6 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">Summary</th>
                    <th scope="col" className="relative px-6 py-3">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {calls.map((call) => {
                    const summaryText = sanitizeText(call.summary) || "-";
                    return (
                      <tr key={call.id} className="hover:bg-slate-50/80 transition-colors group">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-700">
                          {formatDateTime(call.startedAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${call.status === 'ended'
                              ? 'bg-slate-100 text-slate-600 border-slate-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                            }`}>
                            {call.status ?? "-"}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 font-medium family-mono">{formatDuration(call.durationSeconds)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{call.customerNumber ?? "-"}</td>
                        <td className="px-6 py-4 text-sm text-slate-500 max-w-xs truncate">
                          {summaryText}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => openCall(call.id)}
                            className="text-indigo-600 hover:text-indigo-900 font-semibold text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Dialog open={detailOpen} onOpenChange={(open) => (open ? setDetailOpen(true) : clearDetail())}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-xl">Call Transcript</DialogTitle>
            <DialogDescription>
              {selectedId ? `Reviewing details for call ${selectedId}` : "Select a call to inspect its transcript."}
            </DialogDescription>
          </DialogHeader>
          {detailLoading && (
            <div className="flex items-center justify-center py-12">
              <div className="animate-pulse text-slate-400 font-medium">Loading transcript details...</div>
            </div>
          )}
          {detailError && <p className="text-sm text-red-500 bg-red-50 p-4 rounded-lg">{detailError}</p>}
          {!detailLoading && !detailError && detail && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Started</p>
                  <p className="text-sm font-semibold text-slate-900">{formatDateTime(detail.startedAt)}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Duration</p>
                  <p className="text-sm font-semibold text-slate-900">{formatDuration(detail.durationSeconds)}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Customer</p>
                  <p className="text-sm font-semibold text-slate-900">{detail.customerNumber ?? "-"}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Status</p>
                  <p className="text-sm font-semibold text-slate-900">{detail.status ?? "-"}</p>
                </div>
              </div>

              {detail.analysisSummary && (
                <div className="rounded-2xl bg-indigo-50/50 p-5 border border-indigo-100/50">
                  <p className="text-[10px] uppercase font-bold text-indigo-400 mb-2">Analysis Summary</p>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">{detail.analysisSummary}</p>
                </div>
              )}

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-slate-900">Transcript</p>
                  <span className="text-xs text-slate-400">{detail.transcript?.length || 0} messages</span>
                </div>
                <div className="border border-slate-200 rounded-2xl overflow-hidden">
                  {transcriptDisplay}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <CallRecording detail={detail} />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CallTranscripts;
