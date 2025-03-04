import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import VoiceSettings from "./VoiceSettings";
import ResponseSettings from "./ResponseSettings";
import PersonalitySettings from "./PersonalitySettings";
import IntegrationSettings from "./IntegrationSettings";
import VoiceAgents from "./VoiceAgents";

const AIConfiguration = () => {
  return (
    <div className="w-full p-6 bg-background">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">AI Configuration</h1>
      </div>

      <Tabs defaultValue="agents" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="agents">Voice Agents</TabsTrigger>
          <TabsTrigger value="voice">Voice & Speech</TabsTrigger>
          <TabsTrigger value="responses">Responses</TabsTrigger>
          <TabsTrigger value="personality">Personality</TabsTrigger>
          <TabsTrigger value="integrations">AI Integrations</TabsTrigger>
        </TabsList>

        <TabsContent value="agents" className="space-y-4">
          <VoiceAgents />
        </TabsContent>

        <TabsContent value="voice" className="space-y-4">
          <VoiceSettings />
        </TabsContent>

        <TabsContent value="responses" className="space-y-4">
          <ResponseSettings />
        </TabsContent>

        <TabsContent value="personality" className="space-y-4">
          <PersonalitySettings />
        </TabsContent>

        <TabsContent value="integrations" className="space-y-4">
          <IntegrationSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AIConfiguration;