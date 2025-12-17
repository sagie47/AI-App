import React from "react";
import {
  Phone,
  PhoneIncoming,
  PhoneOutgoing,
  PhoneMissed,
  Clock,
  User,
  MoreVertical,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";

interface Call {
  id: string;
  callerName: string;
  phoneNumber: string;
  time: string;
  duration: string;
  status: "completed" | "missed" | "voicemail";
  direction: "incoming" | "outgoing";
}

interface RecentCallsWidgetProps {
  calls?: Call[];
  title?: string;
  onViewAllCalls?: () => void;
  onViewCallDetails?: (callId: string) => void;
}

const RecentCallsWidget = ({
  calls = [
    {
      id: "1",
      callerName: "John Smith",
      phoneNumber: "+1 (555) 123-4567",
      time: "10:30 AM",
      duration: "4:32",
      status: "completed",
      direction: "incoming",
    },
    {
      id: "2",
      callerName: "Sarah Johnson",
      phoneNumber: "+1 (555) 987-6543",
      time: "Yesterday",
      duration: "2:15",
      status: "completed",
      direction: "outgoing",
    },
    {
      id: "3",
      callerName: "Unknown Caller",
      phoneNumber: "+1 (555) 333-2222",
      time: "Yesterday",
      duration: "0:00",
      status: "missed",
      direction: "incoming",
    },
    {
      id: "4",
      callerName: "Michael Brown",
      phoneNumber: "+1 (555) 444-5555",
      time: "2 days ago",
      duration: "1:45",
      status: "voicemail",
      direction: "incoming",
    },
    {
      id: "5",
      callerName: "Lisa Williams",
      phoneNumber: "+1 (555) 777-8888",
      time: "3 days ago",
      duration: "3:20",
      status: "completed",
      direction: "outgoing",
    },
  ],
  title = "Recent Calls",
  onViewAllCalls = () => {},
  onViewCallDetails = () => {},
}: RecentCallsWidgetProps) => {
  const getStatusIcon = (status: string, direction: string) => {
    if (status === "missed")
      return <PhoneMissed className="h-4 w-4 text-red-500" />;
    if (direction === "incoming")
      return <PhoneIncoming className="h-4 w-4 text-green-500" />;
    return <PhoneOutgoing className="h-4 w-4 text-blue-500" />;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <Badge
            variant="outline"
            className="bg-green-50 text-green-700 border-green-200"
          >
            Completed
          </Badge>
        );
      case "missed":
        return (
          <Badge
            variant="outline"
            className="bg-red-50 text-red-700 border-red-200"
          >
            Missed
          </Badge>
        );
      case "voicemail":
        return (
          <Badge
            variant="outline"
            className="bg-blue-50 text-blue-700 border-blue-200"
          >
            Voicemail
          </Badge>
        );
      default:
        return null;
    }
  };

  return (
    <Card className="w-full h-full bg-white overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xl font-bold">{title}</CardTitle>
        <Button variant="outline" size="sm" onClick={onViewAllCalls}>
          View All
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-auto max-h-[340px]">
          <table className="w-full">
            <thead className="bg-muted/50 sticky top-0">
              <tr className="text-left text-xs font-medium text-muted-foreground">
                <th className="p-3">Caller</th>
                <th className="p-3">Time</th>
                <th className="p-3">Duration</th>
                <th className="p-3">Status</th>
                <th className="p-3 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {calls.map((call) => (
                <tr
                  key={call.id}
                  className="border-b hover:bg-muted/50 cursor-pointer"
                  onClick={() => onViewCallDetails(call.id)}
                >
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="bg-muted rounded-full p-2">
                        {getStatusIcon(call.status, call.direction)}
                      </div>
                      <div>
                        <div className="font-medium">{call.callerName}</div>
                        <div className="text-xs text-muted-foreground">
                          {call.phoneNumber}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3 text-muted-foreground" />
                      <span className="text-sm">{call.time}</span>
                    </div>
                  </td>
                  <td className="p-3 text-sm">{call.duration}</td>
                  <td className="p-3">{getStatusBadge(call.status)}</td>
                  <td className="p-3">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={(e) => {
                              e.stopPropagation();
                              // Additional actions menu
                            }}
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>More options</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};

export default RecentCallsWidget;
