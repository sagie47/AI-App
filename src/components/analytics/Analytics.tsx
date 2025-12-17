import React, { useState } from "react";
import CallMetrics from "./CallMetrics";
import CallTranscripts from "./CallTranscripts";
import CallRecordings from "./CallRecordings";
import PerformanceMetrics from "./PerformanceMetrics";
import CustomerInsights from "./CustomerInsights";
import ReportGenerator from "./ReportGenerator";

const Analytics = () => {
  const [activeTab, setActiveTab] = useState("call-metrics");

  const tabs = [
    { id: "call-metrics", label: "Call Metrics" },
    { id: "performance", label: "Performance" },
    { id: "customer-insights", label: "Customer Insights" },
    { id: "reports", label: "Reports" },
  ];

  return (
    <div className="w-full min-h-screen bg-slate-50/50">
      <div className="max-w-[1600px] mx-auto p-6 md:p-10 space-y-10">
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Analytics</h1>
          <p className="text-lg text-slate-500 max-w-2xl">
            Deep dive into your AI agent's performance, call metrics, and customer interactions.
          </p>
        </div>

        {/* Custom Tabs */}
        <div className="flex flex-wrap gap-2">
          <div className="flex p-1.5 bg-white/80 backdrop-blur-xl rounded-2xl border border-slate-200/60 shadow-sm">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${activeTab === tab.id
                  ? "bg-slate-900 text-white shadow-md shadow-slate-900/10 scale-[1.02]"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {activeTab === "call-metrics" && (
            <div className="flex flex-col gap-8">
              {/* Top Row: Key Metrics & Charts */}
              <div className="w-full">
                <CallMetrics />
              </div>

              {/* Bottom Row: Detailed Logs */}
              <div className="flex flex-col gap-8">
                <div className="w-full">
                  <CallTranscripts />
                </div>

                <div className="w-full">
                  <CallRecordings />
                </div>
              </div>
            </div>
          )}

          {activeTab === "performance" && <PerformanceMetrics />}
          {activeTab === "customer-insights" && <CustomerInsights />}
          {activeTab === "reports" && <ReportGenerator />}
        </div>
      </div>
    </div>
  );
};

export default Analytics;


