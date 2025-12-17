import React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const CallSettings = () => {
  return (
    <div className="space-y-6">
      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Call Handling Settings</CardTitle>
          <CardDescription>
            Configure how incoming calls are handled by the AI system
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="ai-answering" className="font-medium">
                  AI Call Answering
                </Label>
                <p className="text-sm text-muted-foreground">
                  Enable AI to answer incoming calls
                </p>
              </div>
              <Switch id="ai-answering" defaultChecked />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="call-recording" className="font-medium">
                  Call Recording
                </Label>
                <p className="text-sm text-muted-foreground">
                  Record all calls for quality and training
                </p>
              </div>
              <Switch id="call-recording" defaultChecked />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="transcription" className="font-medium">
                  Call Transcription
                </Label>
                <p className="text-sm text-muted-foreground">
                  Generate text transcripts of all calls
                </p>
              </div>
              <Switch id="transcription" defaultChecked />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="voicemail" className="font-medium">
                  Voicemail
                </Label>
                <p className="text-sm text-muted-foreground">
                  Allow callers to leave voicemail messages
                </p>
              </div>
              <Switch id="voicemail" defaultChecked />
            </div>
          </div>

          <div className="pt-4 border-t">
            <h3 className="text-sm font-medium mb-3">Call Routing</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="max-ring-time">Maximum Ring Time</Label>
                <Select defaultValue="30">
                  <SelectTrigger id="max-ring-time">
                    <SelectValue placeholder="Select ring time" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 seconds</SelectItem>
                    <SelectItem value="30">30 seconds</SelectItem>
                    <SelectItem value="45">45 seconds</SelectItem>
                    <SelectItem value="60">60 seconds</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="after-hours">After Hours Handling</Label>
                <Select defaultValue="voicemail">
                  <SelectTrigger id="after-hours">
                    <SelectValue placeholder="Select handling method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ai">AI Assistant</SelectItem>
                    <SelectItem value="voicemail">Voicemail Only</SelectItem>
                    <SelectItem value="message">Play Message</SelectItem>
                    <SelectItem value="forward">Forward to Mobile</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t">
            <h3 className="text-sm font-medium mb-3">Business Hours</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="weekday-start">Weekday Start Time</Label>
                <Input type="time" id="weekday-start" defaultValue="09:00" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weekday-end">Weekday End Time</Label>
                <Input type="time" id="weekday-end" defaultValue="17:00" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weekend-start">Weekend Start Time</Label>
                <Input type="time" id="weekend-start" defaultValue="10:00" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weekend-end">Weekend End Time</Label>
                <Input type="time" id="weekend-end" defaultValue="15:00" />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="outline" size="sm" className="bg-primary/10">
                Monday
              </Button>
              <Button variant="outline" size="sm" className="bg-primary/10">
                Tuesday
              </Button>
              <Button variant="outline" size="sm" className="bg-primary/10">
                Wednesday
              </Button>
              <Button variant="outline" size="sm" className="bg-primary/10">
                Thursday
              </Button>
              <Button variant="outline" size="sm" className="bg-primary/10">
                Friday
              </Button>
              <Button variant="outline" size="sm">
                Saturday
              </Button>
              <Button variant="outline" size="sm">
                Sunday
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Call Forwarding</CardTitle>
          <CardDescription>
            Configure call forwarding options when AI cannot handle the call
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="call-forwarding" className="font-medium">
                Enable Call Forwarding
              </Label>
              <p className="text-sm text-muted-foreground">
                Forward calls to staff when needed
              </p>
            </div>
            <Switch id="call-forwarding" defaultChecked />
          </div>

          <div className="space-y-2">
            <Label htmlFor="forward-number">Primary Forwarding Number</Label>
            <Input id="forward-number" placeholder="+1 (555) 123-4567" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="forward-conditions">Forward When</Label>
            <Select defaultValue="request">
              <SelectTrigger id="forward-conditions">
                <SelectValue placeholder="Select condition" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="request">Caller Requests Human</SelectItem>
                <SelectItem value="complex">
                  Complex Inquiry Detected
                </SelectItem>
                <SelectItem value="always">Always After AI Greeting</SelectItem>
                <SelectItem value="business">
                  During Business Hours Only
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="pt-4">
            <Button>Save Settings</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CallSettings;
