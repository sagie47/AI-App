import React, { useState } from "react";
import {
  Calendar,
  Download,
  BarChart3,
  PieChart,
  TrendingUp,
  Clock,
  ThumbsUp,
  MessageSquare,
  Zap,
  Brain,
} from "lucide-react";

const PerformanceMetrics = () => {
  const [timeRange, setTimeRange] = useState("30days");

  const StatCard = ({ title, value, trend, trendGood, icon: Icon, colorClass }: any) => (
    <div className="bg-white rounded-3xl p-6 border border-zinc-200/50 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl ${colorClass}`}>
          <Icon className="h-6 w-6" />
        </div>
        {trend && (
          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${trendGood ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
            {trend}
          </span>
        )}
      </div>
      <div>
        <p className="text-zinc-500 text-sm font-medium mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-zinc-900 tracking-tight">{value}</h3>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900 tracking-tight">Performance Overview</h2>
          <p className="text-zinc-500">
            Metrics for the last {timeRange.replace("days", " days")}
          </p>
        </div>
        <div className="flex gap-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="form-select w-auto py-2.5 pl-4 pr-10 text-sm bg-white border border-zinc-200 shadow-sm"
          >
            <option value="7days">Last 7 days</option>
            <option value="30days">Last 30 days</option>
            <option value="90days">Last 90 days</option>
            <option value="year">Last year</option>
          </select>
          <button className="btn-pill btn-pill-secondary px-4 py-2 h-auto text-sm">
            <Download className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Resolution Rate"
          value="92%"
          trend="+5%"
          trendGood={true}
          icon={ThumbsUp}
          colorClass="bg-green-100 text-green-600"
        />
        <StatCard
          title="Avg. Response Time"
          value="1.2s"
          trend="-0.3s"
          trendGood={true}
          icon={Zap}
          colorClass="bg-blue-100 text-blue-600"
        />
        <StatCard
          title="Satisfaction Score"
          value="4.8"
          trend="+0.2"
          trendGood={true}
          icon={Brain}
          colorClass="bg-yellow-100 text-yellow-600"
        />
        <StatCard
          title="Human Handoff Rate"
          value="8%"
          trend="-2%"
          trendGood={true}
          icon={MessageSquare}
          colorClass="bg-purple-100 text-purple-600"
        />
      </div>

      {/* Charts Grid - Bento Style */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Large Chart */}
        <div className="config-card md:col-span-2 lg:col-span-2 min-h-[400px] flex flex-col">
          <div className="config-card-header flex justify-between items-center mb-6">
            <div>
              <h3 className="config-card-title text-xl">Resolution Trends</h3>
              <p className="config-card-description text-sm">Daily resolution rates over time</p>
            </div>
            <button className="text-zinc-400 hover:text-zinc-600"><TrendingUp className="h-5 w-5" /></button>
          </div>
          <div className="flex-1 bg-zinc-50 rounded-2xl flex items-center justify-center border border-zinc-100">
            <div className="text-center text-zinc-400">
              <TrendingUp className="h-12 w-12 mx-auto mb-3 opacity-20" />
              <p className="text-sm">Chart visualization would appear here</p>
            </div>
          </div>
        </div>

        {/* Smaller Chart */}
        <div className="config-card flex flex-col">
          <div className="config-card-header mb-6">
            <h3 className="config-card-title text-xl">Response Time</h3>
            <p className="config-card-description text-sm">Distribution by speed</p>
          </div>
          <div className="flex-1 bg-zinc-50 rounded-2xl flex items-center justify-center border border-zinc-100">
             <div className="text-center text-zinc-400">
              <Clock className="h-12 w-12 mx-auto mb-3 opacity-20" />
              <p className="text-sm">Distribution chart</p>
            </div>
          </div>
        </div>

        {/* Smaller Chart */}
        <div className="config-card flex flex-col">
          <div className="config-card-header mb-6">
            <h3 className="config-card-title text-xl">Handoff Reasons</h3>
            <p className="config-card-description text-sm">Top transfer triggers</p>
          </div>
          <div className="flex-1 bg-zinc-50 rounded-2xl flex items-center justify-center border border-zinc-100">
             <div className="text-center text-zinc-400">
              <PieChart className="h-12 w-12 mx-auto mb-3 opacity-20" />
              <p className="text-sm">Pie chart visualization</p>
            </div>
          </div>
        </div>

        {/* Medium Chart */}
        <div className="config-card md:col-span-2 flex flex-col">
          <div className="config-card-header mb-6">
            <h3 className="config-card-title text-xl">Performance by Call Type</h3>
            <p className="config-card-description text-sm">Detailed breakdown of interaction categories</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-zinc-500 uppercase bg-zinc-50/50 border-b border-zinc-100">
                <tr>
                  <th className="px-6 py-4 font-semibold">Call Type</th>
                  <th className="px-6 py-4 font-semibold">Volume</th>
                  <th className="px-6 py-4 font-semibold">Duration</th>
                  <th className="px-6 py-4 font-semibold">Resolution</th>
                  <th className="px-6 py-4 font-semibold">Satisfaction</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {[
                  { type: "General Inquiries", vol: 452, dur: "2:15", res: "96%", sat: "4.9" },
                  { type: "Technical Support", vol: 287, dur: "4:30", res: "85%", sat: "4.6" },
                  { type: "Scheduling", vol: 325, dur: "3:10", res: "94%", sat: "4.8" },
                  { type: "Billing", vol: 184, dur: "3:45", res: "88%", sat: "4.5" },
                ].map((row, i) => (
                  <tr key={i} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-zinc-900">{row.type}</td>
                    <td className="px-6 py-4 text-zinc-600">{row.vol}</td>
                    <td className="px-6 py-4 text-zinc-600">{row.dur}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {row.res}
                      </span>
                    </td>
                    <td className="px-6 py-4 flex items-center gap-1 text-zinc-900 font-medium">
                      <ThumbsUp className="h-3 w-3 text-yellow-500" /> {row.sat}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceMetrics;
