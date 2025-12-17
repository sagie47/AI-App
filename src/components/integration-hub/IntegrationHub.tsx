import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import CalendarIntegrations from "./CalendarIntegrations";
import CRMIntegrations from "./CRMIntegrations";
import CommunicationIntegrations from "./CommunicationIntegrations";
import CustomIntegrations from "./CustomIntegrations";

const IntegrationHub = () => {
  return (
    <div className="w-full p-6 bg-background">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Integration Hub</h1>
      </div>

      <Tabs defaultValue="calendar" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="calendar">Calendar</TabsTrigger>
          <TabsTrigger value="crm">CRM Systems</TabsTrigger>
          <TabsTrigger value="communication">Communication</TabsTrigger>
          <TabsTrigger value="custom">Custom APIs</TabsTrigger>
        </TabsList>

        <TabsContent value="calendar" className="space-y-4">
          <CalendarIntegrations />
        </TabsContent>

        <TabsContent value="crm" className="space-y-4">
          <CRMIntegrations />
        </TabsContent>

        <TabsContent value="communication" className="space-y-4">
          <CommunicationIntegrations />
        </TabsContent>

        <TabsContent value="custom" className="space-y-4">
          <CustomIntegrations />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default IntegrationHub;
