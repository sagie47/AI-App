import React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  ExternalLink,
  Lock,
  Database,
  BrainCircuit,
  RefreshCw,
} from "lucide-react";

const IntegrationSettings = () => {
  return (
    <div className="space-y-6">
      <Card className="bg-white">
        <CardHeader>
          <CardTitle>AI Model Configuration</CardTitle>
          <CardDescription>
            Configure the AI models powering your call answering system
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="advanced-model" className="font-medium">
                  Use Advanced AI Model
                </Label>
                <p className="text-sm text-muted-foreground">
                  Higher accuracy but slightly slower response times
                </p>
              </div>
              <Switch id="advanced-model" defaultChecked />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="context-memory" className="font-medium">
                  Enhanced Context Memory
                </Label>
                <p className="text-sm text-muted-foreground">
                  Remember more details from longer conversations
                </p>
              </div>
              <Switch id="context-memory" defaultChecked />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="sentiment-analysis" className="font-medium">
                  Sentiment Analysis
                </Label>
                <p className="text-sm text-muted-foreground">
                  Detect caller emotions and adapt responses
                </p>
              </div>
              <Switch id="sentiment-analysis" defaultChecked />
            </div>
          </div>

          <div className="pt-4 border-t">
            <h3 className="text-sm font-medium mb-3">Knowledge Base</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="kb-source">Knowledge Source</Label>
                <div className="flex gap-2">
                  <Input
                    id="kb-source"
                    placeholder="https://your-company-website.com"
                    defaultValue="https://example.com"
                    className="flex-1"
                  />
                  <Button variant="outline">
                    <RefreshCw className="h-4 w-4 mr-2" /> Sync
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  The AI will use information from this source to answer
                  questions about your business.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="custom-knowledge">Custom Knowledge</Label>
                <Textarea
                  id="custom-knowledge"
                  placeholder="Add any specific information the AI should know about your business..."
                  className="min-h-[100px]"
                />
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="border-t pt-6">
          <Button className="w-full sm:w-auto">Save AI Model Settings</Button>
        </CardFooter>
      </Card>

      <Card className="bg-white">
        <CardHeader>
          <CardTitle>External AI Services</CardTitle>
          <CardDescription>
            Connect to third-party AI services to enhance capabilities
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="border rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex gap-3">
                  <div className="p-2 rounded-full bg-blue-100">
                    <BrainCircuit className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-medium">OpenAI Integration</h3>
                    <p className="text-sm text-muted-foreground">
                      Use GPT models for enhanced natural language understanding
                    </p>
                  </div>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="mt-4 pl-10 space-y-2">
                <Label htmlFor="openai-key">API Key</Label>
                <div className="flex gap-2">
                  <Input
                    id="openai-key"
                    type="password"
                    placeholder="sk-..."
                    defaultValue="sk-••••••••••••••••••••••"
                    className="flex-1"
                  />
                  <Button variant="outline" size="icon">
                    <Lock className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex gap-3">
                  <div className="p-2 rounded-full bg-purple-100">
                    <Database className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-medium">Pinecone Vector Database</h3>
                    <p className="text-sm text-muted-foreground">
                      Semantic search for your knowledge base
                    </p>
                  </div>
                </div>
                <Switch />
              </div>
              <div className="mt-4 pl-10 space-y-2">
                <Button variant="outline" className="w-full">
                  <ExternalLink className="h-4 w-4 mr-2" /> Connect Pinecone
                </Button>
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex gap-3">
                  <div className="p-2 rounded-full bg-green-100">
                    <BrainCircuit className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-medium">Custom ML Model</h3>
                    <p className="text-sm text-muted-foreground">
                      Connect your own machine learning model
                    </p>
                  </div>
                </div>
                <Switch />
              </div>
              <div className="mt-4 pl-10 space-y-2">
                <Label htmlFor="model-endpoint">Model Endpoint URL</Label>
                <Input
                  id="model-endpoint"
                  placeholder="https://your-model-endpoint.com/api"
                />
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <div>
                    <Label htmlFor="model-key" className="text-xs">
                      API Key
                    </Label>
                    <Input id="model-key" placeholder="Enter API key" />
                  </div>
                  <div>
                    <Label htmlFor="model-version" className="text-xs">
                      Version
                    </Label>
                    <Input id="model-version" placeholder="v1.0" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default IntegrationSettings;
