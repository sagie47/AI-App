import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import CallHistory from "./CallHistory";
import CallScripts from "./CallScripts";
import VoicemailManager from "./VoicemailManager";
import CallSettings from "./CallSettings";

const CallManagement = () => {
  return (
    <div className="w-full p-6 bg-background">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Call Management</h1>
      </div>

      <Tabs defaultValue="history" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="history">Call History</TabsTrigger>
          <TabsTrigger value="scripts">Call Scripts</TabsTrigger>
          <TabsTrigger value="voicemail">Voicemail</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="history" className="space-y-4">
          <CallHistory />
        </TabsContent>

        <TabsContent value="scripts" className="space-y-4">
          <CallScripts />
        </TabsContent>

        <TabsContent value="voicemail" className="space-y-4">
          <VoicemailManager />
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <CallSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CallManagement;
