import React, { useEffect, useState } from "react";
import { useAuth } from "@clerk/clerk-react";

type HistoryPoint = { timestamp: string | null; value: number };
type Resp = { from: string; to: string; assistantId: string | null; callCount: number; minutesUsed: number; minutesHistory: HistoryPoint[] };

const formatMinutes = (minutes?: number | null) => {
  if (minutes === undefined || minutes === null) return "-";
  const rounded = Math.round(minutes * 10) / 10;
  return rounded.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 1 });
};

export default function CallMetrics() {
  const { getToken } = useAuth();
  const today = new Date().toISOString().slice(0, 10);
  const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);

  const [from, setFrom] = useState(weekAgo);
  const [to, setTo] = useState(today);
  const [assistantId, setAssistantId] = useState<string>("");
  const [data, setData] = useState<Resp | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    if (from > to) {
      setErr("From date must be before To date");
      return;
    }
    setLoading(true);
    setErr(null);
    try {
      const token = await getToken();
      const u = new URL("/api/metrics/calls", window.location.origin);
      u.searchParams.set("from", from);
      u.searchParams.set("to", to);
      if (assistantId) u.searchParams.set("assistantId", assistantId);
      const r = await fetch(u.toString().replace(window.location.origin, ""), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!r.ok) throw new Error(await r.text());
      const json = (await r.json()) as Resp;
      json.minutesHistory = Array.isArray(json.minutesHistory) ? json.minutesHistory : [];
      setData(json);
    } catch (e: any) {
      setErr(e?.message || "Failed to load");
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const callCountDisplay = loading ? "" : data?.callCount?.toLocaleString() ?? "";
  const minutesDisplay = loading ? "" : formatMinutes(data?.minutesUsed);
  const history = data?.minutesHistory ?? [];

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-1">
        <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
          Call Overview
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-xl p-1.5 border border-slate-200/60 shadow-sm hover:border-slate-300 transition-colors">
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="bg-transparent border-0 text-xs font-semibold text-slate-600 focus:ring-0 cursor-pointer outline-none"
            />
            <span className="text-slate-300 text-[10px] uppercase font-bold tracking-wider">to</span>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="bg-transparent border-0 text-xs font-semibold text-slate-600 focus:ring-0 cursor-pointer outline-none"
            />
          </div>
          <button
            onClick={load}
            disabled={loading || from > to}
            className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:text-slate-900 hover:border-slate-300 transition-all shadow-sm active:scale-95 disabled:opacity-50"
          >
            Refresh Data
          </button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Metric Card 1: Total Calls */}
        <div className="md:col-span-1 p-6 bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex flex-col h-full justify-between gap-4">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path fillRule="evenodd" d="M1.5 4.5a3 3 0 013-3h1.372c.86 0 1.61.586 1.819 1.42l1.105 4.423a1.875 1.875 0 01-.694 1.955l-1.293.97c-.135.101-.164.249-.126.352a11.285 11.285 0 006.697 6.697c.103.038.25.009.352-.126l.97-1.293a1.875 1.875 0 011.955-.694l4.423 1.105c.834.209 1.42.959 1.42 1.82V19.5a3 3 0 01-3 3h-2.25C8.552 22.5 1.5 15.448 1.5 5.25V4.5z" clipRule="evenodd" />
                </svg>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold tracking-wide uppercase">Active</span>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Total Calls</p>
              <div className="text-4xl font-bold tracking-tight text-slate-900">
                {callCountDisplay}
              </div>
            </div>
          </div>
        </div>

        {/* Metric Card 2: Minutes Used */}
        <div className="md:col-span-1 p-6 bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex flex-col h-full justify-between gap-4">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 6a.75.75 0 00-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 000-1.5h-3.75V6z" clipRule="evenodd" />
                </svg>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold tracking-wide uppercase">Usage</span>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Minutes Used</p>
              <div className="text-4xl font-bold tracking-tight text-slate-900">
                {minutesDisplay}
              </div>
            </div>
          </div>
        </div>

        {/* Metric Card 3: Activity Trend */}
        <div className="md:col-span-1 p-6 bg-slate-900 text-white rounded-3xl shadow-lg shadow-slate-900/10 flex flex-col justify-between overflow-hidden relative">
          <div className="absolute top-0 right-0 p-32 bg-indigo-500/20 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>

          <div className="relative z-10 mb-4">
            <p className="text-sm font-medium text-slate-300 mb-1">Activity Trend</p>
            <h4 className="text-lg font-semibold">Daily Volume</h4>
          </div>

          <div className="relative z-10 flex items-end gap-1.5 h-24 mt-auto">
            {history.length > 0 ? (
              history.map((point, idx) => {
                const maxVal = Math.max(...history.map((p) => p.value), 1);
                const height = Math.max((point.value / maxVal) * 100, 10);
                return (
                  <div
                    key={`${point.timestamp ?? "unknown"}-${idx}`}
                    className="flex-1 flex flex-col justify-end gap-1 group relative"
                  >
                    <div
                      className="w-full bg-white/20 rounded-t-sm group-hover:bg-white/90 transition-all duration-300 cursor-help"
                      style={{ height: `${height}%` }}
                    ></div>
                    {/* Tooltip */}
                    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-white text-slate-900 text-[10px] font-bold px-2 py-1 rounded shadow-xl hidden group-hover:block z-20 whitespace-nowrap">
                      {formatMinutes(point.value)}m
                      <div className="text-[8px] text-slate-500 font-normal">
                        {point.timestamp ? new Date(point.timestamp).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' }) : ''}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="w-full text-center text-slate-500 text-xs py-4">No activity data</div>
            )}
          </div>
        </div>

      </div>

      {data && (
        <div className="text-[10px] text-slate-400 font-medium px-2 text-right">
          Data range: {data.from} — {data.to} {data.assistantId && `• Assistant: ${data.assistantId}`}
        </div>
      )}

      {err && <div className="p-4 rounded-xl bg-red-50 text-red-600 border border-red-100 text-sm font-medium">{err}</div>}
    </div>
  );
}
