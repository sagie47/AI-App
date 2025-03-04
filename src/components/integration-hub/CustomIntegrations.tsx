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
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Code,
  Database,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Webhook,
} from "lucide-react";

interface CustomIntegration {
  id: string;
  name: string;
  type: "webhook" | "api" | "database";
  url: string;
  method?: string;
  headers?: string;
  enabled: boolean;
}

const CustomIntegrations = () => {
  const [integrations, setIntegrations] = useState<CustomIntegration[]>([
    {
      id: "1",
      name: "Order System Webhook",
      type: "webhook",
      url: "https://api.example.com/orders/webhook",
      method: "POST",
      headers: '{"Authorization": "Bearer token123"}',
      enabled: true,
    },
    {
      id: "2",
      name: "Customer Database",
      type: "database",
      url: "https://db.example.com/customers",
      enabled: false,
    },
  ]);

  const [editingIntegration, setEditingIntegration] =
    useState<CustomIntegration | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const handleEdit = (integration: CustomIntegration) => {
    setEditingIntegration({ ...integration });
    setIsCreating(false);
  };

  const handleCreate = () => {
    setEditingIntegration({
      id: `new-${Date.now()}`,
      name: "",
      type: "webhook",
      url: "",
      method: "GET",
      headers: "",
      enabled: false,
    });
    setIsCreating(true);
  };

  const handleSave = () => {
    if (!editingIntegration) return;

    if (isCreating) {
      setIntegrations([...integrations, editingIntegration]);
    } else {
      setIntegrations(
        integrations.map((i) =>
          i.id === editingIntegration.id ? editingIntegration : i,
        ),
      );
    }

    setEditingIntegration(null);
    setIsCreating(false);
  };

  const handleCancel = () => {
    setEditingIntegration(null);
    setIsCreating(false);
  };

  const handleDelete = (id: string) => {
    setIntegrations(integrations.filter((i) => i.id !== id));
  };

  const handleToggle = (id: string, enabled: boolean) => {
    setIntegrations(
      integrations.map((i) => (i.id === id ? { ...i, enabled } : i)),
    );
  };

  const getIntegrationIcon = (type: string) => {
    switch (type) {
      case "webhook":
        return <Webhook className="h-5 w-5 text-purple-600" />;
      case "api":
        return <Code className="h-5 w-5 text-blue-600" />;
      case "database":
        return <Database className="h-5 w-5 text-green-600" />;
      default:
        return <Code className="h-5 w-5 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Integration Editor */}
      {editingIntegration && (
        <Card className="bg-white">
          <CardHeader>
            <CardTitle>
              {isCreating ? "Create New Integration" : "Edit Integration"}
            </CardTitle>
            <CardDescription>
              {isCreating
                ? "Configure a new custom integration"
                : "Modify your existing integration"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="integration-name">Integration Name</Label>
                <Input
                  id="integration-name"
                  value={editingIntegration.name}
                  onChange={(e) =>
                    setEditingIntegration({
                      ...editingIntegration,
                      name: e.target.value,
                    })
                  }
                  placeholder="Enter a name for this integration"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="integration-type">Integration Type</Label>
                <Select
                  value={editingIntegration.type}
                  onValueChange={(value: "webhook" | "api" | "database") =>
                    setEditingIntegration({
                      ...editingIntegration,
                      type: value,
                    })
                  }
                >
                  <SelectTrigger id="integration-type">
                    <SelectValue placeholder="Select integration type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="webhook">Webhook</SelectItem>
                    <SelectItem value="api">REST API</SelectItem>
                    <SelectItem value="database">Database</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="integration-url">Endpoint URL</Label>
              <Input
                id="integration-url"
                value={editingIntegration.url}
                onChange={(e) =>
                  setEditingIntegration({
                    ...editingIntegration,
                    url: e.target.value,
                  })
                }
                placeholder="https://api.example.com/endpoint"
              />
            </div>

            {(editingIntegration.type === "webhook" ||
              editingIntegration.type === "api") && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="integration-method">HTTP Method</Label>
                  <Select
                    value={editingIntegration.method || "GET"}
                    onValueChange={(value) =>
                      setEditingIntegration({
                        ...editingIntegration,
                        method: value,
                      })
                    }
                  >
                    <SelectTrigger id="integration-method">
                      <SelectValue placeholder="Select HTTP method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="GET">GET</SelectItem>
                      <SelectItem value="POST">POST</SelectItem>
                      <SelectItem value="PUT">PUT</SelectItem>
                      <SelectItem value="DELETE">DELETE</SelectItem>
                      <SelectItem value="PATCH">PATCH</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="integration-headers">Headers (JSON)</Label>
                  <Input
                    id="integration-headers"
                    value={editingIntegration.headers || ""}
                    onChange={(e) =>
                      setEditingIntegration({
                        ...editingIntegration,
                        headers: e.target.value,
                      })
                    }
                    placeholder='{"Authorization": "Bearer token"}'
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="integration-test-payload">
                Test Payload (JSON)
              </Label>
              <Textarea
                id="integration-test-payload"
                placeholder='{"key": "value"}'
                className="min-h-[100px] font-mono text-sm"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="integration-enabled"
                checked={editingIntegration.enabled}
                onCheckedChange={(checked) =>
                  setEditingIntegration({
                    ...editingIntegration,
                    enabled: checked,
                  })
                }
              />
              <Label htmlFor="integration-enabled">Enable Integration</Label>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between border-t pt-6">
            <Button variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <div className="flex gap-2">
              <Button variant="outline">
                <RefreshCw className="h-4 w-4 mr-2" /> Test Connection
              </Button>
              <Button onClick={handleSave}>
                <Save className="h-4 w-4 mr-2" /> Save Integration
              </Button>
            </div>
          </CardFooter>
        </Card>
      )}

      <Card className="bg-white">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>Custom Integrations</CardTitle>
              <CardDescription>
                Create custom integrations with external systems
              </CardDescription>
            </div>
            <Button onClick={handleCreate}>
              <Plus className="h-4 w-4 mr-2" /> New Integration
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {integrations.length > 0 ? (
            <div className="space-y-4">
              {integrations.map((integration) => (
                <div key={integration.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex gap-3">
                      <div className="p-2 rounded-full bg-muted">
                        {getIntegrationIcon(integration.type)}
                      </div>
                      <div>
                        <h3 className="font-medium">{integration.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {integration.url}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className="text-xs px-1 py-0 h-5 bg-muted text-muted-foreground">
                            {integration.type.toUpperCase()}
                          </Badge>
                          {integration.method && (
                            <Badge className="text-xs px-1 py-0 h-5 bg-muted text-muted-foreground">
                              {integration.method}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={integration.enabled}
                        onCheckedChange={(checked) =>
                          handleToggle(integration.id, checked)
                        }
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(integration)}
                      >
                        <Code className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(integration.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Webhook className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <h3 className="text-lg font-medium">No custom integrations</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Create your first integration to connect with external systems
              </p>
              <Button className="mt-4" onClick={handleCreate}>
                <Plus className="h-4 w-4 mr-2" /> Create Integration
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Webhook Documentation</CardTitle>
          <CardDescription>
            Information for developers to integrate with your system
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Inbound Webhook URL</Label>
            <div className="flex gap-2">
              <Input
                value="https://api.example.com/webhooks/inbound/abc123"
                readOnly
              />
              <Button variant="outline" size="icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                >
                  <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                </svg>
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Use this URL to send data to your AI call system
            </p>
          </div>

          <div className="space-y-2">
            <Label>Authentication</Label>
            <div className="flex gap-2">
              <Input value="Bearer abc123xyz456" type="password" readOnly />
              <Button variant="outline" size="icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                >
                  <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                </svg>
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Example Request</Label>
            <div className="bg-muted p-3 rounded-md">
              <pre className="text-xs overflow-x-auto">
                {`curl -X POST https://api.example.com/webhooks/inbound/abc123 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer abc123xyz456" \
  -d '{
    "caller": "+15551234567",
    "timestamp": "2023-06-15T10:30:00Z",
    "duration": 120,
    "transcript": "Hello, I'd like to schedule an appointment..."
  }'`}
              </pre>
            </div>
          </div>

          <div className="pt-4">
            <Button variant="outline" className="w-full">
              View Full API Documentation
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CustomIntegrations;

// Missing Badge component
const Badge = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  return (
    <span className={`inline-flex items-center rounded-full ${className}`}>
      {children}
    </span>
  );
};
