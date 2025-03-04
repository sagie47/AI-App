import React from "react";
import { Routes, Route } from "react-router-dom";
import { cn } from "@/lib/utils";
import Sidebar from "./Sidebar";
import DashboardHeader from "./DashboardHeader";
import Home from "../home";
import CallManagement from "../call-management/CallManagement";
import AIConfiguration from "../ai-config/AIConfiguration";
import IntegrationHub from "../integration-hub/IntegrationHub";
import Analytics from "../analytics/Analytics";
import Notifications from "../notifications/Notifications";
import Subscriptions from "../subscriptions/Subscriptions";

const Dashboard = () => {
  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <DashboardHeader />

        {/* Dashboard Content */}
        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/calls" element={<CallManagement />} />
            <Route path="/ai-config" element={<AIConfiguration />} />
            <Route path="/integrations" element={<IntegrationHub />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/subscriptions" element={<Subscriptions />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;