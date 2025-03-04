import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import CallMetrics from "./CallMetrics";
import PerformanceMetrics from "./PerformanceMetrics";
import CustomerInsights from "./CustomerInsights";
import ReportGenerator from "./ReportGenerator";

const Analytics = () => {
  return (
    <div className="w-full p-6 bg-background">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Analytics</h1>
      </div>

      <Tabs defaultValue="call-metrics" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="call-metrics">Call Metrics</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="customer-insights">Customer Insights</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="call-metrics" className="space-y-4">
          <CallMetrics />
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <PerformanceMetrics />
        </TabsContent>

        <TabsContent value="customer-insights" className="space-y-4">
          <CustomerInsights />
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <ReportGenerator />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Analytics;
