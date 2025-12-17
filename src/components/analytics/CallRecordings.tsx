import React, { useEffect, useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import CallRecording from "./CallRecording";

const todayIso = () => new Date().toISOString().slice(0, 10);
const isoNDaysAgo = (days: number) => new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);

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

type CallSummary = {
  id: string;
  startedAt: string | null;
  durationSeconds: number | null;
  customerNumber: string | null;
  recordingUrl: string | null;
  recordingMono: string | null;
  recordingStereo: string | null;
  recordingVideo: string | null;
};

const CallRecordings: React.FC = () => {
  const { getToken } = useAuth();
  const [from, setFrom] = useState(() => isoNDaysAgo(7));
  const [to, setTo] = useState(() => todayIso());
  const [calls, setCalls] = useState<CallSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedCall, setSelectedCall] = useState<CallSummary | null>(null);
  const [recordingLoading, setRecordingLoading] = useState(false);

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
      setCalls(list);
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

  const playRecording = async (call: CallSummary) => {
    // We need to fetch detail to get the secure/signed recording URL if it's not in the list
    // But list often doesn't have the full recording URL object if it's complex.
    // Assuming we need to fetch detail to be safe, similar to Transcripts.
    setSelectedCall(call);
    setDetailOpen(true);
    setRecordingLoading(true);

    try {
      const token = await getToken();
      const response = await fetch(`/api/metrics/calls/${call.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Failed to load recording details");
      const detail = await response.json();
      setSelectedCall(detail); // Update with full details (including resolved recordingUrl)
    } catch (e) {
      console.error("Failed to load recording", e);
    } finally {
      setRecordingLoading(false);
    }
  };

  return (
    <>
      <div className="bg-white rounded-3xl border border-slate-200/60 shadow-sm h-full flex flex-col overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">Recordings</h3>
            <button
              onClick={loadCalls}
              disabled={!canRefresh}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors"
            >
              {loading ? "..." : "Refresh"}
            </button>
          </div>
          <p className="text-sm text-slate-500">
            Audio logs of recent calls.
          </p>

          <div className="flex flex-wrap items-center gap-2 mt-2">
            <div className="w-full flex items-center gap-2 bg-slate-50 rounded-xl p-1.5 border border-slate-200 shadow-sm">
              <input
                type="date"
                className="flex-1 bg-transparent border-0 text-xs font-semibold text-slate-600 focus:ring-0 cursor-pointer outline-none min-w-0"
                value={from}
                max={to}
                onChange={(event) => setFrom(event.target.value)}
              />
              <span className="text-slate-300 text-[10px] uppercase font-bold tracking-wider">to</span>
              <input
                type="date"
                className="flex-1 bg-transparent border-0 text-xs font-semibold text-slate-600 focus:ring-0 cursor-pointer outline-none min-w-0"
                value={to}
                min={from}
                onChange={(event) => setTo(event.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-0">
          {error && <div className="m-4 p-3 rounded-xl bg-red-50 text-red-600 border border-red-100 text-xs font-medium">{error}</div>}

          {!error && calls.length === 0 && !loading && (
            <div className="flex flex-col items-center justify-center h-40 text-center p-4">
              <p className="text-slate-900 font-medium text-sm">No recordings</p>
              <p className="text-xs text-slate-500">Check date range.</p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
            {calls.map((call) => (
              <div key={call.id} className="p-4 bg-slate-50 hover:bg-white hover:shadow-md border border-slate-100 rounded-2xl transition-all group flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center flex-shrink-0 text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors shadow-sm">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                        <path fillRule="evenodd" d="M19.952 1.651a.75.75 0 01.298 1.049l-7 12a.75.75 0 01-1.207 0l-7-12a.75.75 0 011.05-.298L12 5.698l9.002-3.297zM2.215 17.653A.75.75 0 013 18.375c0 1.258.125 2.483.365 3.673a.75.75 0 11-1.47.304A18.966 18.966 0 011.5 18.375a.75.75 0 01.715-.722zm21.035-1.443a.75.75 0 01.715.722c0 1.341-.122 2.65-.355 3.927a.75.75 0 11-1.475-.278A17.472 17.472 0 0022.5 18.375a.75.75 0 01.75-.722zM12 12.75a4.5 4.5 0 100 9 4.5 4.5 0 000-9z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {call.customerNumber || "Unknown"}
                      </p>
                      <p className="text-xs font-medium text-slate-500">
                        {formatDateTime(call.startedAt)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100/50">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                    {formatDuration(call.durationSeconds)}
                  </span>
                  <button
                    onClick={() => playRecording(call)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-600 hover:text-indigo-600 hover:border-indigo-200 hover:shadow-sm transition-all"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3">
                      <path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z" clipRule="evenodd" />
                    </svg>
                    Play
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Recording Playback</DialogTitle>
            <DialogDescription>
              {selectedCall?.id ? `Recording for call ${selectedCall.id}` : "Loading..."}
            </DialogDescription>
          </DialogHeader>
          {recordingLoading && (
            <div className="flex justify-center p-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
            </div>
          )}
          {!recordingLoading && selectedCall && (
            <div className="pt-2">
              <CallRecording detail={selectedCall} />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CallRecordings;