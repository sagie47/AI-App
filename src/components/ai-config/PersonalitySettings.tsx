import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";

const PersonalitySettings = () => {
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const personalityTemplates = [
    {
      id: "professional",
      name: "Professional",
      description: "Formal, efficient, and business-oriented",
    },
    {
      id: "friendly",
      name: "Friendly",
      description: "Warm, approachable, and conversational",
    },
    {
      id: "supportive",
      name: "Supportive",
      description: "Empathetic, patient, and helpful",
    },
    {
      id: "technical",
      name: "Technical Expert",
      description: "Knowledgeable, precise, and detailed",
    },
    {
      id: "casual",
      name: "Casual",
      description: "Relaxed, informal, and personable",
    },
    {
      id: "custom",
      name: "Custom",
      description: "Create your own personality profile",
    },
  ];

  return (
    <div className="space-y-6">
      <Card className="bg-white">
        <CardHeader>
          <CardTitle>AI Personality</CardTitle>
          <CardDescription>
            Define how your AI assistant presents itself to callers
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <Label className="text-sm font-medium">Personality Templates</Label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {personalityTemplates.map((template) => (
                <div
                  key={template.id}
                  className={`border rounded-lg p-4 cursor-pointer transition-colors ${selectedTemplate === template.id ? "border-primary bg-primary/5" : "hover:bg-muted/50"}`}
                  onClick={() => setSelectedTemplate(template.id)}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium">{template.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {template.description}
                      </p>
                    </div>
                    {selectedTemplate === template.id && (
                      <div className="h-4 w-4 rounded-full bg-primary"></div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t">
            <h3 className="text-sm font-medium mb-4">Personality Traits</h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="formality">Formality</Label>
                  <span className="text-sm text-muted-foreground">
                    Professional
                  </span>
                </div>
                <Slider
                  id="formality"
                  min={1}
                  max={5}
                  step={1}
                  defaultValue={[4]}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Casual</span>
                  <span>Formal</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="friendliness">Friendliness</Label>
                  <span className="text-sm text-muted-foreground">Warm</span>
                </div>
                <Slider
                  id="friendliness"
                  min={1}
                  max={5}
                  step={1}
                  defaultValue={[4]}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Reserved</span>
                  <span>Warm</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="patience">Patience</Label>
                  <span className="text-sm text-muted-foreground">
                    Very Patient
                  </span>
                </div>
                <Slider
                  id="patience"
                  min={1}
                  max={5}
                  step={1}
                  defaultValue={[5]}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Direct</span>
                  <span>Patient</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="humor">Humor</Label>
                  <span className="text-sm text-muted-foreground">
                    Occasional
                  </span>
                </div>
                <Slider
                  id="humor"
                  min={1}
                  max={5}
                  step={1}
                  defaultValue={[2]}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Serious</span>
                  <span>Humorous</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t">
            <h3 className="text-sm font-medium mb-4">
              Identity & Introduction
            </h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="ai-name">AI Assistant Name</Label>
                <Input
                  id="ai-name"
                  placeholder="e.g., Alex, Nova, etc."
                  defaultValue="Nova"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="introduction">Introduction Script</Label>
                <Textarea
                  id="introduction"
                  placeholder="Hello, this is Nova, the virtual assistant for [Company Name]. How may I help you today?"
                  defaultValue="Hello, this is Nova, the virtual assistant for [Company Name]. How may I help you today?"
                  className="min-h-[100px]"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  This is how your AI will introduce itself at the beginning of
                  calls.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="border-t pt-6">
          <Button className="w-full sm:w-auto">
            Save Personality Settings
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default PersonalitySettings;
