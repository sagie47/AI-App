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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Check,
  ExternalLink,
  MessageSquare,
  Phone,
  RefreshCw,
  Settings,
  X,
} from "lucide-react";

const CommunicationIntegrations = () => {
  return (
    <div className="space-y-6">
      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Communication Platforms</CardTitle>
          <CardDescription>
            Connect your communication platforms to integrate with the AI call
            system
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Twilio */}
          <div className="border rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex gap-3">
                <div className="p-2 rounded-full bg-red-100">
                  <Phone className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <h3 className="font-medium">Twilio</h3>
                  <div className="flex items-center mt-1">
                    <Check className="h-4 w-4 text-green-500 mr-1" />
                    <span className="text-sm text-green-600">Connected</span>
                  </div>
                </div>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="mt-4 pl-10 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="twilio-sid">Account SID</Label>
                  <Input
                    id="twilio-sid"
                    value="AC••••••••••••••••••••••"
                    readOnly
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="twilio-token">Auth Token</Label>
                  <Input
                    id="twilio-token"
                    value="••••••••••••••••••••••"
                    type="password"
                    readOnly
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="twilio-phone">Twilio Phone Number</Label>
                <Input id="twilio-phone" value="+1 (555) 123-4567" readOnly />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Settings className="h-4 w-4 mr-2" /> Settings
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-red-500 hover:text-red-700"
                >
                  <X className="h-4 w-4 mr-2" /> Disconnect
                </Button>
              </div>
            </div>
          </div>

          {/* Slack */}
          <div className="border rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex gap-3">
                <div className="p-2 rounded-full bg-purple-100">
                  <MessageSquare className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-medium">Slack</h3>
                  <p className="text-sm text-muted-foreground">
                    Get call notifications in Slack
                  </p>
                </div>
              </div>
              <Switch />
            </div>
            <div className="mt-4 pl-10">
              <Button variant="outline">
                <ExternalLink className="h-4 w-4 mr-2" /> Connect Slack
              </Button>
            </div>
          </div>

          {/* Microsoft Teams */}
          <div className="border rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex gap-3">
                <div className="p-2 rounded-full bg-blue-100">
                  <MessageSquare className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-medium">Microsoft Teams</h3>
                  <p className="text-sm text-muted-foreground">
                    Get call notifications in Teams
                  </p>
                </div>
              </div>
              <Switch />
            </div>
            <div className="mt-4 pl-10">
              <Button variant="outline">
                <ExternalLink className="h-4 w-4 mr-2" /> Connect Teams
              </Button>
            </div>
          </div>

          {/* SendGrid */}
          <div className="border rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex gap-3">
                <div className="p-2 rounded-full bg-blue-100">
                  <MessageSquare className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-medium">SendGrid</h3>
                  <p className="text-sm text-muted-foreground">
                    Send email notifications via SendGrid
                  </p>
                </div>
              </div>
              <Switch />
            </div>
            <div className="mt-4 pl-10">
              <Button variant="outline">
                <ExternalLink className="h-4 w-4 mr-2" /> Connect SendGrid
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Notification Settings</CardTitle>
          <CardDescription>
            Configure how and when notifications are sent
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="notification-events">Notify On</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="flex items-center space-x-2">
                <Switch id="notify-missed" defaultChecked />
                <Label htmlFor="notify-missed">Missed Calls</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="notify-voicemail" defaultChecked />
                <Label htmlFor="notify-voicemail">New Voicemails</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="notify-appointment" defaultChecked />
                <Label htmlFor="notify-appointment">New Appointments</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="notify-transcripts" defaultChecked />
                <Label htmlFor="notify-transcripts">Call Transcripts</Label>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notification-channels">Notification Channels</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="flex items-center space-x-2">
                <Switch id="channel-email" defaultChecked />
                <Label htmlFor="channel-email">Email</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="channel-sms" defaultChecked />
                <Label htmlFor="channel-sms">SMS</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="channel-slack" />
                <Label htmlFor="channel-slack">Slack</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch id="channel-teams" />
                <Label htmlFor="channel-teams">Microsoft Teams</Label>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notification-recipients">Default Recipients</Label>
            <Input
              id="notification-recipients"
              placeholder="email@example.com, another@example.com"
              defaultValue="admin@example.com, support@example.com"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Separate multiple email addresses with commas
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notification-urgency">Notification Urgency</Label>
            <Select defaultValue="medium">
              <SelectTrigger id="notification-urgency">
                <SelectValue placeholder="Select urgency level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low - Batch notifications</SelectItem>
                <SelectItem value="medium">
                  Medium - Send within 5 minutes
                </SelectItem>
                <SelectItem value="high">High - Send immediately</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
        <CardFooter className="border-t pt-6">
          <Button className="w-full sm:w-auto">
            Save Notification Settings
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default CommunicationIntegrations;
