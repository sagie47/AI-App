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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Calendar,
  Check,
  ExternalLink,
  RefreshCw,
  Settings,
  X,
} from "lucide-react";

const CalendarIntegrations = () => {
  return (
    <div className="space-y-6">
      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Calendar Integrations</CardTitle>
          <CardDescription>
            Connect your calendars to allow the AI to schedule appointments
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Google Calendar */}
          <div className="border rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex gap-3">
                <div className="p-2 rounded-full bg-blue-100">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-medium">Google Calendar</h3>
                  <div className="flex items-center mt-1">
                    <Check className="h-4 w-4 text-green-500 mr-1" />
                    <span className="text-sm text-green-600">Connected</span>
                    <span className="text-xs text-muted-foreground ml-2">
                      as john.doe@example.com
                    </span>
                  </div>
                </div>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="mt-4 pl-10 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="google-calendars">Calendars to Use</Label>
                <Select defaultValue="all">
                  <SelectTrigger id="google-calendars">
                    <SelectValue placeholder="Select calendars" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Calendars</SelectItem>
                    <SelectItem value="primary">
                      Primary Calendar Only
                    </SelectItem>
                    <SelectItem value="work">Work Calendar Only</SelectItem>
                    <SelectItem value="custom">Custom Selection</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="google-write" className="font-medium">
                    Allow Creating Events
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Let AI create new calendar events
                  </p>
                </div>
                <Switch id="google-write" defaultChecked />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <RefreshCw className="h-4 w-4 mr-2" /> Sync Now
                </Button>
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

          {/* Microsoft Outlook */}
          <div className="border rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex gap-3">
                <div className="p-2 rounded-full bg-blue-100">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-medium">Microsoft Outlook</h3>
                  <p className="text-sm text-muted-foreground">
                    Connect your Outlook calendar
                  </p>
                </div>
              </div>
              <Switch />
            </div>
            <div className="mt-4 pl-10">
              <Button variant="outline">
                <ExternalLink className="h-4 w-4 mr-2" /> Connect Outlook
              </Button>
            </div>
          </div>

          {/* Apple Calendar */}
          <div className="border rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex gap-3">
                <div className="p-2 rounded-full bg-gray-100">
                  <Calendar className="h-5 w-5 text-gray-600" />
                </div>
                <div>
                  <h3 className="font-medium">Apple Calendar</h3>
                  <p className="text-sm text-muted-foreground">
                    Connect your iCloud calendar
                  </p>
                </div>
              </div>
              <Switch />
            </div>
            <div className="mt-4 pl-10">
              <Button variant="outline">
                <ExternalLink className="h-4 w-4 mr-2" /> Connect Apple Calendar
              </Button>
            </div>
          </div>

          {/* Calendly */}
          <div className="border rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex gap-3">
                <div className="p-2 rounded-full bg-blue-100">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-medium">Calendly</h3>
                  <p className="text-sm text-muted-foreground">
                    Use Calendly for appointment scheduling
                  </p>
                </div>
              </div>
              <Switch />
            </div>
            <div className="mt-4 pl-10">
              <Button variant="outline">
                <ExternalLink className="h-4 w-4 mr-2" /> Connect Calendly
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Appointment Settings</CardTitle>
          <CardDescription>
            Configure how the AI handles appointment scheduling
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="default-duration">
              Default Appointment Duration
            </Label>
            <Select defaultValue="30">
              <SelectTrigger id="default-duration">
                <SelectValue placeholder="Select duration" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="15">15 minutes</SelectItem>
                <SelectItem value="30">30 minutes</SelectItem>
                <SelectItem value="45">45 minutes</SelectItem>
                <SelectItem value="60">60 minutes</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="buffer-time">
              Buffer Time Between Appointments
            </Label>
            <Select defaultValue="15">
              <SelectTrigger id="buffer-time">
                <SelectValue placeholder="Select buffer time" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">No buffer</SelectItem>
                <SelectItem value="5">5 minutes</SelectItem>
                <SelectItem value="10">10 minutes</SelectItem>
                <SelectItem value="15">15 minutes</SelectItem>
                <SelectItem value="30">30 minutes</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="confirmation-email" className="font-medium">
                Send Confirmation Emails
              </Label>
              <p className="text-sm text-muted-foreground">
                Automatically send email confirmations
              </p>
            </div>
            <Switch id="confirmation-email" defaultChecked />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="reminder" className="font-medium">
                Send Reminders
              </Label>
              <p className="text-sm text-muted-foreground">
                Send reminders before appointments
              </p>
            </div>
            <Switch id="reminder" defaultChecked />
          </div>

          <div className="space-y-2">
            <Label htmlFor="reminder-time">Reminder Time</Label>
            <Select defaultValue="24">
              <SelectTrigger id="reminder-time">
                <SelectValue placeholder="Select reminder time" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 hour before</SelectItem>
                <SelectItem value="2">2 hours before</SelectItem>
                <SelectItem value="24">24 hours before</SelectItem>
                <SelectItem value="48">48 hours before</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
        <CardFooter className="border-t pt-6">
          <Button className="w-full sm:w-auto">Save Calendar Settings</Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default CalendarIntegrations;
