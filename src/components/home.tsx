import React, { useEffect, useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import { cn } from "../lib/utils";
import MetricsOverview from "./dashboard/MetricsOverview";
import RecentCallsWidget from "./dashboard/RecentCallsWidget";
import AppointmentRequestsWidget from "./dashboard/AppointmentRequestsWidget";
import QuickActions from "./dashboard/QuickActions";

const Home = () => {
  const { getToken } = useAuth();
  const [totalCalls, setTotalCalls] = useState(0);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const token = await getToken();
        const response = await fetch("/api/metrics/calls", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setTotalCalls(data.callCount || 0);
        }
      } catch (error) {
        console.error("Failed to load metrics", error);
      }
    };
    fetchMetrics();
  }, []);

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Quick Actions */}
        <QuickActions />

        {/* Metrics Overview */}
        <MetricsOverview
          totalCalls={totalCalls}
          avgResponseTime="1m 45s"
          satisfactionScore={92}
          pendingAppointments={8}
        />

        {/* Widgets Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Calls Widget */}
          <RecentCallsWidget
            onViewAllCalls={() => console.log("View all calls clicked")}
            onViewCallDetails={(id) =>
              console.log(`View call details for ${id}`)
            }
          />

          {/* Appointment Requests Widget */}
          <AppointmentRequestsWidget
            onAccept={(id) => console.log(`Accepted appointment ${id}`)}
            onDecline={(id) => console.log(`Declined appointment ${id}`)}
            onReschedule={(id) => console.log(`Reschedule appointment ${id}`)}
          />
        </div>
      </div>
    </div>
  );
};

export default Home;
