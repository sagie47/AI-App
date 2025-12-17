import React, { useState } from "react";
import { Routes, Route } from "react-router-dom";
import Sidebar from "./Sidebar";
import DashboardHeader from "./DashboardHeader";
import Home from "../home";
import CallManagement from "../call-management/CallManagement";
import AIConfiguration from "../ai-config/AIConfiguration";
import IntegrationHub from "../integration-hub/IntegrationHub";
import Analytics from "../analytics/Analytics";
import Notifications from "../notifications/Notifications";
import Subscriptions from "../subscriptions/Subscriptions";
import Onboarding from "../onboarding/Onboarding";
import Support from "../support/Support";

const Dashboard = () => {
  const [scrolled, setScrolled] = useState(false);

  const handleScroll = (e: React.UIEvent<HTMLElement>) => {
    setScrolled(e.currentTarget.scrollTop > 10);
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-50">
          <DashboardHeader scrolled={scrolled} />
        </div>

        {/* Dashboard Content */}
        <main
          className="flex-1 overflow-y-auto pt-20"
          onScroll={handleScroll}
        >
          <Routes>
            <Route index element={<Home />} />
            <Route path="onboarding" element={<Onboarding />} />
            <Route path="calls" element={<CallManagement />} />
            <Route path="ai-config" element={<AIConfiguration />} />
            <Route path="integrations" element={<IntegrationHub />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="subscriptions" element={<Subscriptions />} />
            <Route path="support" element={<Support />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
