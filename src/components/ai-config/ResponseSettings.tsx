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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";

const ResponseSettings = () => {
  return (
    <div className="space-y-6">
      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Response Behavior</CardTitle>
          <CardDescription>
            Configure how the AI responds to different types of calls
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="interrupt" className="font-medium">
                  Allow Interruptions
                </Label>
                <p className="text-sm text-muted-foreground">
                  Let callers interrupt the AI mid-response
                </p>
              </div>
              <Switch id="interrupt" defaultChecked />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="confirmation" className="font-medium">
                  Confirmation Prompts
                </Label>
                <p className="text-sm text-muted-foreground">
                  Confirm important details with the caller
                </p>
              </div>
              <Switch id="confirmation" defaultChecked />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="human-handoff" className="font-medium">
                  Human Handoff Detection
                </Label>
                <p className="text-sm text-muted-foreground">
                  Detect when to transfer to a human agent
                </p>
              </div>
              <Switch id="human-handoff" defaultChecked />
            </div>
          </div>

          <div className="pt-4 border-t">
            <h3 className="text-sm font-medium mb-3">Response Timing</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="response-speed">Response Speed</Label>
                  <span className="text-sm text-muted-foreground">Normal</span>
                </div>
                <Slider
                  id="response-speed"
                  min={1}
                  max={5}
                  step={1}
                  defaultValue={[3]}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Slower</span>
                  <span>Faster</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="pause-duration">Natural Pause Duration</Label>
                  <span className="text-sm text-muted-foreground">Medium</span>
                </div>
                <Slider
                  id="pause-duration"
                  min={1}
                  max={5}
                  step={1}
                  defaultValue={[3]}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Shorter</span>
                  <span>Longer</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t">
            <h3 className="text-sm font-medium mb-3">Fallback Responses</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="not-understood">
                  When AI Doesn't Understand
                </Label>
                <Textarea
                  id="not-understood"
                  placeholder="I'm sorry, I didn't quite catch that. Could you please repeat?"
                  defaultValue="I'm sorry, I didn't quite catch that. Could you please repeat?"
                  className="min-h-[80px]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cant-help">When AI Can't Help</Label>
                <Textarea
                  id="cant-help"
                  placeholder="I apologize, but I'm not able to assist with that request. Would you like me to connect you with a human representative?"
                  defaultValue="I apologize, but I'm not able to assist with that request. Would you like me to connect you with a human representative?"
                  className="min-h-[80px]"
                />
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="border-t pt-6">
          <Button className="w-full sm:w-auto">Save Response Settings</Button>
        </CardFooter>
      </Card>

      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Advanced Response Options</CardTitle>
          <CardDescription>
            Fine-tune how the AI generates responses
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="response-model">AI Response Model</Label>
            <Select defaultValue="balanced">
              <SelectTrigger id="response-model">
                <SelectValue placeholder="Select model" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fast">Fast (Optimized for speed)</SelectItem>
                <SelectItem value="balanced">Balanced</SelectItem>
                <SelectItem value="precise">
                  Precise (Optimized for accuracy)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label htmlFor="creativity">Response Creativity</Label>
              <span className="text-sm text-muted-foreground">Moderate</span>
            </div>
            <Slider
              id="creativity"
              min={1}
              max={5}
              step={1}
              defaultValue={[3]}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Conservative</span>
              <span>Creative</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label htmlFor="conciseness">Response Conciseness</Label>
              <span className="text-sm text-muted-foreground">Balanced</span>
            </div>
            <Slider
              id="conciseness"
              min={1}
              max={5}
              step={1}
              defaultValue={[3]}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Detailed</span>
              <span>Concise</span>
            </div>
          </div>

          <div className="pt-4">
            <Button variant="outline" className="w-full">
              Test Current Settings
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ResponseSettings;
