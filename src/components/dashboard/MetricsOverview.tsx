import React from "react";
import { Card, CardContent } from "../ui/card";
import { Progress } from "../ui/progress";
import { PhoneCall, Clock, Calendar, ThumbsUp } from "lucide-react";

interface MetricCardProps {
  icon: React.ReactNode;
  title: string;
  value: string | number;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  progress?: number;
}

const MetricCard = ({
  icon,
  title,
  value,
  change = "+5%",
  changeType = "positive",
  progress = 75,
}: MetricCardProps) => {
  const changeColorClass = {
    positive: "text-green-500",
    negative: "text-red-500",
    neutral: "text-gray-500",
  }[changeType];

  return (
    <Card className="bg-white shadow-sm">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="p-2 rounded-full bg-primary/10 text-primary">
            {icon}
          </div>
          <div className={`text-sm font-medium ${changeColorClass}`}>
            {change}
          </div>
        </div>
        <div className="mt-3">
          <h3 className="text-sm font-medium text-gray-500">{title}</h3>
          <p className="text-2xl font-bold mt-1">{value}</p>
        </div>
        <div className="mt-3">
          <Progress value={progress} className="h-1" />
        </div>
      </CardContent>
    </Card>
  );
};

interface MetricsOverviewProps {
  totalCalls?: number;
  avgResponseTime?: string;
  satisfactionScore?: number;
  pendingAppointments?: number;
}

const MetricsOverview = ({
  totalCalls = 128,
  avgResponseTime = "1m 45s",
  satisfactionScore = 92,
  pendingAppointments = 8,
}: MetricsOverviewProps) => {
  return (
    <div className="w-full bg-gray-50 p-4 rounded-lg">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Metrics Overview</h2>
        <div className="text-sm text-gray-500">Last 30 days</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={<PhoneCall size={20} />}
          title="Total Calls"
          value={totalCalls}
          change="+12%"
          changeType="positive"
          progress={85}
        />

        <MetricCard
          icon={<Clock size={20} />}
          title="Avg. Response Time"
          value={avgResponseTime}
          change="-8%"
          changeType="positive"
          progress={70}
        />

        <MetricCard
          icon={<ThumbsUp size={20} />}
          title="Satisfaction Score"
          value={`${satisfactionScore}%`}
          change="+2%"
          changeType="positive"
          progress={satisfactionScore}
        />

        <MetricCard
          icon={<Calendar size={20} />}
          title="Pending Appointments"
          value={pendingAppointments}
          change="+3"
          changeType="neutral"
          progress={60}
        />
      </div>
    </div>
  );
};

export default MetricsOverview;
