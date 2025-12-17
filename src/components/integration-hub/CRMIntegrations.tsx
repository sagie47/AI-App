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
  Check,
  Database,
  ExternalLink,
  RefreshCw,
  Settings,
  Users,
  X,
} from "lucide-react";

const CRMIntegrations = () => {
  return (
    <div className="space-y-6">
      <Card className="bg-white">
        <CardHeader>
          <CardTitle>CRM Integrations</CardTitle>
          <CardDescription>
            Connect your CRM systems to sync customer data with the AI call
            system
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Salesforce */}
          <div className="border rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex gap-3">
                <div className="p-2 rounded-full bg-blue-100">
                  <Database className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-medium">Salesforce</h3>
                  <div className="flex items-center mt-1">
                    <Check className="h-4 w-4 text-green-500 mr-1" />
                    <span className="text-sm text-green-600">Connected</span>
                    <span className="text-xs text-muted-foreground ml-2">
                      as admin@company.com
                    </span>
                  </div>
                </div>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="mt-4 pl-10 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="salesforce-objects">Sync Objects</Label>
                <Select defaultValue="contacts-leads">
                  <SelectTrigger id="salesforce-objects">
                    <SelectValue placeholder="Select objects to sync" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="contacts-leads">
                      Contacts & Leads
                    </SelectItem>
                    <SelectItem value="all">All Objects</SelectItem>
                    <SelectItem value="contacts">Contacts Only</SelectItem>
                    <SelectItem value="leads">Leads Only</SelectItem>
                    <SelectItem value="opportunities">
                      Opportunities Only
                    </SelectItem>
                    <SelectItem value="custom">Custom Selection</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="salesforce-write" className="font-medium">
                    Allow Creating Records
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Let AI create new CRM records
                  </p>
                </div>
                <Switch id="salesforce-write" defaultChecked />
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

          {/* HubSpot */}
          <div className="border rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex gap-3">
                <div className="p-2 rounded-full bg-orange-100">
                  <Users className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <h3 className="font-medium">HubSpot</h3>
                  <p className="text-sm text-muted-foreground">
                    Connect your HubSpot CRM
                  </p>
                </div>
              </div>
              <Switch />
            </div>
            <div className="mt-4 pl-10">
              <Button variant="outline">
                <ExternalLink className="h-4 w-4 mr-2" /> Connect HubSpot
              </Button>
            </div>
          </div>

          {/* Zoho CRM */}
          <div className="border rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex gap-3">
                <div className="p-2 rounded-full bg-green-100">
                  <Database className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-medium">Zoho CRM</h3>
                  <p className="text-sm text-muted-foreground">
                    Connect your Zoho CRM
                  </p>
                </div>
              </div>
              <Switch />
            </div>
            <div className="mt-4 pl-10">
              <Button variant="outline">
                <ExternalLink className="h-4 w-4 mr-2" /> Connect Zoho
              </Button>
            </div>
          </div>

          {/* Pipedrive */}
          <div className="border rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex gap-3">
                <div className="p-2 rounded-full bg-gray-100">
                  <Database className="h-5 w-5 text-gray-600" />
                </div>
                <div>
                  <h3 className="font-medium">Pipedrive</h3>
                  <p className="text-sm text-muted-foreground">
                    Connect your Pipedrive CRM
                  </p>
                </div>
              </div>
              <Switch />
            </div>
            <div className="mt-4 pl-10">
              <Button variant="outline">
                <ExternalLink className="h-4 w-4 mr-2" /> Connect Pipedrive
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white">
        <CardHeader>
          <CardTitle>CRM Data Settings</CardTitle>
          <CardDescription>
            Configure how customer data is used and updated
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="auto-create" className="font-medium">
                Auto-Create Contacts
              </Label>
              <p className="text-sm text-muted-foreground">
                Create new contacts for unknown callers
              </p>
            </div>
            <Switch id="auto-create" defaultChecked />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="auto-update" className="font-medium">
                Auto-Update Records
              </Label>
              <p className="text-sm text-muted-foreground">
                Update existing records with new information
              </p>
            </div>
            <Switch id="auto-update" defaultChecked />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="call-logging" className="font-medium">
                Call Logging
              </Label>
              <p className="text-sm text-muted-foreground">
                Log all calls in the CRM system
              </p>
            </div>
            <Switch id="call-logging" defaultChecked />
          </div>

          <div className="space-y-2">
            <Label htmlFor="data-priority">Data Priority</Label>
            <Select defaultValue="newest">
              <SelectTrigger id="data-priority">
                <SelectValue placeholder="Select data priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest Data Wins</SelectItem>
                <SelectItem value="crm">CRM Data Takes Priority</SelectItem>
                <SelectItem value="call">
                  Call System Data Takes Priority
                </SelectItem>
                <SelectItem value="manual">Manual Resolution</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">
              Determines which data source takes priority when conflicts occur.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="sync-frequency">Sync Frequency</Label>
            <Select defaultValue="realtime">
              <SelectTrigger id="sync-frequency">
                <SelectValue placeholder="Select sync frequency" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="realtime">Real-time</SelectItem>
                <SelectItem value="hourly">Hourly</SelectItem>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="manual">Manual Only</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
        <CardFooter className="border-t pt-6">
          <Button className="w-full sm:w-auto">Save CRM Settings</Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default CRMIntegrations;
