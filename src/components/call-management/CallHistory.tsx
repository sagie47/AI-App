import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  PhoneIncoming,
  PhoneOutgoing,
  PhoneMissed,
  Search,
  Calendar,
  Download,
  Filter,
} from "lucide-react";

interface Call {
  id: string;
  callerName: string;
  phoneNumber: string;
  date: string;
  time: string;
  duration: string;
  status: "completed" | "missed" | "voicemail";
  direction: "incoming" | "outgoing";
  transcript?: string;
  notes?: string;
}

const CallHistory = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");

  const calls: Call[] = [
    {
      id: "1",
      callerName: "John Smith",
      phoneNumber: "+1 (555) 123-4567",
      date: "2023-06-15",
      time: "10:30 AM",
      duration: "4:32",
      status: "completed",
      direction: "incoming",
      transcript: "Hello, I'm calling about your premium service plan...",
      notes: "Customer interested in upgrading to premium plan",
    },
    {
      id: "2",
      callerName: "Sarah Johnson",
      phoneNumber: "+1 (555) 987-6543",
      date: "2023-06-14",
      time: "2:15 PM",
      duration: "2:15",
      status: "completed",
      direction: "outgoing",
      transcript: "Hi Sarah, I'm calling to follow up on our conversation...",
    },
    {
      id: "3",
      callerName: "Unknown Caller",
      phoneNumber: "+1 (555) 333-2222",
      date: "2023-06-14",
      time: "11:45 AM",
      duration: "0:00",
      status: "missed",
      direction: "incoming",
    },
    {
      id: "4",
      callerName: "Michael Brown",
      phoneNumber: "+1 (555) 444-5555",
      date: "2023-06-13",
      time: "3:20 PM",
      duration: "1:45",
      status: "voicemail",
      direction: "incoming",
      transcript:
        "Hi, this is Michael. I'd like to schedule a demo of your service...",
    },
    {
      id: "5",
      callerName: "Lisa Williams",
      phoneNumber: "+1 (555) 777-8888",
      date: "2023-06-12",
      time: "9:10 AM",
      duration: "3:20",
      status: "completed",
      direction: "outgoing",
      transcript:
        "Good morning Lisa, I'm calling to confirm our appointment...",
      notes: "Appointment confirmed for Friday at 2pm",
    },
  ];

  const filteredCalls = calls.filter((call) => {
    const matchesSearch =
      call.callerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      call.phoneNumber.includes(searchTerm) ||
      (call.transcript &&
        call.transcript.toLowerCase().includes(searchTerm.toLowerCase()));

    if (filter === "all") return matchesSearch;
    if (filter === "incoming")
      return matchesSearch && call.direction === "incoming";
    if (filter === "outgoing")
      return matchesSearch && call.direction === "outgoing";
    if (filter === "missed") return matchesSearch && call.status === "missed";
    if (filter === "voicemail")
      return matchesSearch && call.status === "voicemail";

    return matchesSearch;
  });

  const getStatusIcon = (status: string, direction: string) => {
    if (status === "missed")
      return <PhoneMissed className="h-5 w-5 text-red-500" />;
    if (direction === "incoming")
      return <PhoneIncoming className="h-5 w-5 text-green-500" />;
    return <PhoneOutgoing className="h-5 w-5 text-blue-500" />;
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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <Card className="w-full bg-white">
      <CardHeader className="pb-2">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <CardTitle>Call History</CardTitle>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                className="pl-10 w-full"
                placeholder="Search calls..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="icon">
                <Calendar className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon">
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
        <div className="flex gap-2 mt-4 flex-wrap">
          <Button
            variant={filter === "all" ? "secondary" : "outline"}
            size="sm"
            onClick={() => setFilter("all")}
          >
            All Calls
          </Button>
          <Button
            variant={filter === "incoming" ? "secondary" : "outline"}
            size="sm"
            onClick={() => setFilter("incoming")}
          >
            <PhoneIncoming className="h-4 w-4 mr-2" />
            Incoming
          </Button>
          <Button
            variant={filter === "outgoing" ? "secondary" : "outline"}
            size="sm"
            onClick={() => setFilter("outgoing")}
          >
            <PhoneOutgoing className="h-4 w-4 mr-2" />
            Outgoing
          </Button>
          <Button
            variant={filter === "missed" ? "secondary" : "outline"}
            size="sm"
            onClick={() => setFilter("missed")}
          >
            <PhoneMissed className="h-4 w-4 mr-2" />
            Missed
          </Button>
          <Button
            variant={filter === "voicemail" ? "secondary" : "outline"}
            size="sm"
            onClick={() => setFilter("voicemail")}
          >
            Voicemail
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b text-left text-xs font-medium text-muted-foreground">
                <th className="p-3">Caller</th>
                <th className="p-3">Date & Time</th>
                <th className="p-3">Duration</th>
                <th className="p-3">Status</th>
                <th className="p-3">Notes</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCalls.map((call) => (
                <tr key={call.id} className="border-b hover:bg-muted/50">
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
                    <div className="font-medium">{formatDate(call.date)}</div>
                    <div className="text-xs text-muted-foreground">
                      {call.time}
                    </div>
                  </td>
                  <td className="p-3">{call.duration}</td>
                  <td className="p-3">{getStatusBadge(call.status)}</td>
                  <td className="p-3">
                    <div className="max-w-xs truncate text-sm">
                      {call.notes ||
                        (call.transcript && "Has transcript") ||
                        "-"}
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        Details
                      </Button>
                      {call.status === "voicemail" && (
                        <Button variant="outline" size="sm">
                          Listen
                        </Button>
                      )}
                    </div>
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

export default CallHistory;
