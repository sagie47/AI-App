import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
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
  Bell,
  Check,
  Clock,
  Mail,
  MessageSquare,
  Phone,
  Settings,
  Smartphone,
  Trash2,
  X,
} from "lucide-react";

const Notifications = () => {
  const [notifications, setNotifications] = useState([
    {
      id: "1",
      type: "missed-call",
      title: "Missed Call",
      description: "Missed call from John Smith (+1 555-123-4567)",
      time: "10 minutes ago",
      read: false,
    },
    {
      id: "2",
      type: "voicemail",
      title: "New Voicemail",
      description: "New voicemail from Sarah Johnson (45 seconds)",
      time: "25 minutes ago",
      read: false,
    },
    {
      id: "3",
      type: "appointment",
      title: "Appointment Scheduled",
      description:
        "Michael Brown scheduled an appointment for tomorrow at 2:30 PM",
      time: "1 hour ago",
      read: true,
    },
    {
      id: "4",
      type: "system",
      title: "System Update",
      description: "AI model has been updated to the latest version",
      time: "3 hours ago",
      read: true,
    },
    {
      id: "5",
      type: "missed-call",
      title: "Missed Call",
      description: "Missed call from Lisa Williams (+1 555-987-6543)",
      time: "Yesterday",
      read: true,
    },
  ]);

  const markAsRead = (id: string) => {
    setNotifications(
      notifications.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification,
      ),
    );
  };

  const markAllAsRead = () => {
    setNotifications(
      notifications.map((notification) => ({ ...notification, read: true })),
    );
  };

  const deleteNotification = (id: string) => {
    setNotifications(
      notifications.filter((notification) => notification.id !== id),
    );
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "missed-call":
        return <Phone className="h-5 w-5 text-red-500" />;
      case "voicemail":
        return <MessageSquare className="h-5 w-5 text-blue-500" />;
      case "appointment":
        return <Clock className="h-5 w-5 text-green-500" />;
      case "system":
        return <Settings className="h-5 w-5 text-purple-500" />;
      default:
        return <Bell className="h-5 w-5 text-gray-500" />;
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="w-full p-6 bg-background">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Notifications</h1>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="unread">
              Unread
              {unreadCount > 0 && (
                <span className="ml-1 bg-primary text-primary-foreground rounded-full h-5 w-5 flex items-center justify-center text-xs">
                  {unreadCount}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="calls">Calls</TabsTrigger>
            <TabsTrigger value="appointments">Appointments</TabsTrigger>
            <TabsTrigger value="system">System</TabsTrigger>
          </TabsList>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={markAllAsRead}>
              <Check className="h-4 w-4 mr-2" /> Mark All Read
            </Button>
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <TabsContent value="all" className="space-y-4">
          <NotificationList
            notifications={notifications}
            markAsRead={markAsRead}
            deleteNotification={deleteNotification}
          />
        </TabsContent>

        <TabsContent value="unread" className="space-y-4">
          <NotificationList
            notifications={notifications.filter((n) => !n.read)}
            markAsRead={markAsRead}
            deleteNotification={deleteNotification}
          />
        </TabsContent>

        <TabsContent value="calls" className="space-y-4">
          <NotificationList
            notifications={notifications.filter(
              (n) => n.type === "missed-call" || n.type === "voicemail",
            )}
            markAsRead={markAsRead}
            deleteNotification={deleteNotification}
          />
        </TabsContent>

        <TabsContent value="appointments" className="space-y-4">
          <NotificationList
            notifications={notifications.filter(
              (n) => n.type === "appointment",
            )}
            markAsRead={markAsRead}
            deleteNotification={deleteNotification}
          />
        </TabsContent>

        <TabsContent value="system" className="space-y-4">
          <NotificationList
            notifications={notifications.filter((n) => n.type === "system")}
            markAsRead={markAsRead}
            deleteNotification={deleteNotification}
          />
        </TabsContent>
      </Tabs>

      <div className="mt-8 space-y-6">
        <Card className="bg-white">
          <CardHeader>
            <CardTitle>Notification Settings</CardTitle>
            <CardDescription>
              Configure how and when you receive notifications
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Notification Types</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="missed-calls" className="font-medium">
                      Missed Calls
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Notify when calls are missed
                    </p>
                  </div>
                  <Switch id="missed-calls" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="voicemails" className="font-medium">
                      Voicemails
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Notify for new voicemails
                    </p>
                  </div>
                  <Switch id="voicemails" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="appointments" className="font-medium">
                      Appointments
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Notify for new appointments
                    </p>
                  </div>
                  <Switch id="appointments" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="system-updates" className="font-medium">
                      System Updates
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Notify for system changes
                    </p>
                  </div>
                  <Switch id="system-updates" defaultChecked />
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <h3 className="text-sm font-medium">Notification Channels</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-muted-foreground" />
                    <Label htmlFor="in-app" className="font-medium">
                      In-App Notifications
                    </Label>
                  </div>
                  <Switch id="in-app" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <Label htmlFor="email" className="font-medium">
                      Email Notifications
                    </Label>
                  </div>
                  <Switch id="email" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Smartphone className="h-4 w-4 text-muted-foreground" />
                    <Label htmlFor="sms" className="font-medium">
                      SMS Notifications
                    </Label>
                  </div>
                  <Switch id="sms" />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-muted-foreground" />
                    <Label htmlFor="slack" className="font-medium">
                      Slack Notifications
                    </Label>
                  </div>
                  <Switch id="slack" />
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <h3 className="text-sm font-medium">
                Email Notification Settings
              </h3>
              <div className="space-y-2">
                <Label htmlFor="email-address">Email Address</Label>
                <Input
                  id="email-address"
                  placeholder="your@email.com"
                  defaultValue="admin@example.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email-frequency">Email Digest Frequency</Label>
                <Select defaultValue="realtime">
                  <SelectTrigger id="email-frequency">
                    <SelectValue placeholder="Select frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="realtime">
                      Real-time (Immediate)
                    </SelectItem>
                    <SelectItem value="hourly">Hourly Digest</SelectItem>
                    <SelectItem value="daily">Daily Digest</SelectItem>
                    <SelectItem value="weekly">Weekly Digest</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <h3 className="text-sm font-medium">Do Not Disturb</h3>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="dnd" className="font-medium">
                    Enable Do Not Disturb
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Pause all notifications
                  </p>
                </div>
                <Switch id="dnd" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dnd-start">Start Time</Label>
                  <Input type="time" id="dnd-start" defaultValue="22:00" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dnd-end">End Time</Label>
                  <Input type="time" id="dnd-end" defaultValue="08:00" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

interface NotificationListProps {
  notifications: Array<{
    id: string;
    type: string;
    title: string;
    description: string;
    time: string;
    read: boolean;
  }>;
  markAsRead: (id: string) => void;
  deleteNotification: (id: string) => void;
}

const NotificationList = ({
  notifications,
  markAsRead,
  deleteNotification,
}: NotificationListProps) => {
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "missed-call":
        return <Phone className="h-5 w-5 text-red-500" />;
      case "voicemail":
        return <MessageSquare className="h-5 w-5 text-blue-500" />;
      case "appointment":
        return <Clock className="h-5 w-5 text-green-500" />;
      case "system":
        return <Settings className="h-5 w-5 text-purple-500" />;
      default:
        return <Bell className="h-5 w-5 text-gray-500" />;
    }
  };

  if (notifications.length === 0) {
    return (
      <Card className="bg-white">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Bell className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium">No notifications</h3>
          <p className="text-sm text-muted-foreground mt-1">
            You're all caught up! No new notifications to display.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white">
      <CardContent className="p-0">
        <div className="divide-y">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`p-4 flex items-start gap-3 ${!notification.read ? "bg-muted/30" : ""}`}
            >
              <div className="p-2 rounded-full bg-muted flex-shrink-0">
                {getNotificationIcon(notification.type)}
              </div>
              <div className="flex-grow">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-medium">{notification.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {notification.description}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {notification.time}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    {!notification.read && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => markAsRead(notification.id)}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-red-500 hover:text-red-700"
                      onClick={() => deleteNotification(notification.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                {notification.type === "missed-call" && (
                  <div className="flex gap-2 mt-2">
                    <Button variant="outline" size="sm">
                      <Phone className="h-3 w-3 mr-1" /> Call Back
                    </Button>
                    <Button variant="outline" size="sm">
                      <MessageSquare className="h-3 w-3 mr-1" /> Send Message
                    </Button>
                  </div>
                )}
                {notification.type === "voicemail" && (
                  <div className="flex gap-2 mt-2">
                    <Button variant="outline" size="sm">
                      <Phone className="h-3 w-3 mr-1" /> Call Back
                    </Button>
                    <Button variant="outline" size="sm">
                      Play Voicemail
                    </Button>
                  </div>
                )}
                {notification.type === "appointment" && (
                  <div className="flex gap-2 mt-2">
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default Notifications;
