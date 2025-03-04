import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Search,
  Play,
  Download,
  Trash2,
  MessageSquare,
  Check,
  Clock,
} from "lucide-react";

interface Voicemail {
  id: string;
  callerName: string;
  phoneNumber: string;
  date: string;
  time: string;
  duration: string;
  status: "new" | "listened" | "archived";
  transcript?: string;
  audioUrl: string;
}

const VoicemailManager = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");

  const voicemails: Voicemail[] = [
    {
      id: "1",
      callerName: "John Smith",
      phoneNumber: "+1 (555) 123-4567",
      date: "2023-06-15",
      time: "10:30 AM",
      duration: "0:45",
      status: "new",
      transcript:
        "Hi, this is John Smith calling about your service. I'd like to get more information about your premium plan. Please call me back at your earliest convenience.",
      audioUrl: "#",
    },
    {
      id: "2",
      callerName: "Sarah Johnson",
      phoneNumber: "+1 (555) 987-6543",
      date: "2023-06-14",
      time: "2:15 PM",
      duration: "1:20",
      status: "listened",
      transcript:
        "Hello, I'm calling to schedule an appointment for next week. I'm available on Tuesday or Thursday afternoon. My number is 555-987-6543. Thanks!",
      audioUrl: "#",
    },
    {
      id: "3",
      callerName: "Unknown Caller",
      phoneNumber: "+1 (555) 333-2222",
      date: "2023-06-14",
      time: "11:45 AM",
      duration: "0:30",
      status: "new",
      transcript:
        "This is Mike from ABC Company. I saw your product online and I'm interested in a demo. Please call me back at 555-333-2222.",
      audioUrl: "#",
    },
    {
      id: "4",
      callerName: "Michael Brown",
      phoneNumber: "+1 (555) 444-5555",
      date: "2023-06-13",
      time: "3:20 PM",
      duration: "0:55",
      status: "archived",
      transcript:
        "Hi, this is Michael Brown following up on our conversation last week. I've decided to go ahead with the service. Please call me to finalize the details.",
      audioUrl: "#",
    },
    {
      id: "5",
      callerName: "Lisa Williams",
      phoneNumber: "+1 (555) 777-8888",
      date: "2023-06-12",
      time: "9:10 AM",
      duration: "1:10",
      status: "listened",
      transcript:
        "Good morning, this is Lisa Williams. I need to reschedule our appointment for tomorrow. Please call me back to find a new time that works.",
      audioUrl: "#",
    },
  ];

  const filteredVoicemails = voicemails.filter((voicemail) => {
    const matchesSearch =
      voicemail.callerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      voicemail.phoneNumber.includes(searchTerm) ||
      (voicemail.transcript &&
        voicemail.transcript.toLowerCase().includes(searchTerm.toLowerCase()));

    if (filter === "all") return matchesSearch;
    if (filter === "new") return matchesSearch && voicemail.status === "new";
    if (filter === "listened")
      return matchesSearch && voicemail.status === "listened";
    if (filter === "archived")
      return matchesSearch && voicemail.status === "archived";

    return matchesSearch;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "new":
        return (
          <Badge
            variant="outline"
            className="bg-blue-50 text-blue-700 border-blue-200"
          >
            New
          </Badge>
        );
      case "listened":
        return (
          <Badge
            variant="outline"
            className="bg-green-50 text-green-700 border-green-200"
          >
            Listened
          </Badge>
        );
      case "archived":
        return (
          <Badge
            variant="outline"
            className="bg-gray-50 text-gray-700 border-gray-200"
          >
            Archived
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
          <CardTitle>
            Voicemail Manager
            <Badge variant="secondary" className="ml-2">
              {voicemails.filter((v) => v.status === "new").length} New
            </Badge>
          </CardTitle>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              className="pl-10 w-full md:w-64"
              placeholder="Search voicemails..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="flex gap-2 mt-4 flex-wrap">
          <Button
            variant={filter === "all" ? "secondary" : "outline"}
            size="sm"
            onClick={() => setFilter("all")}
          >
            All
          </Button>
          <Button
            variant={filter === "new" ? "secondary" : "outline"}
            size="sm"
            onClick={() => setFilter("new")}
          >
            New
          </Button>
          <Button
            variant={filter === "listened" ? "secondary" : "outline"}
            size="sm"
            onClick={() => setFilter("listened")}
          >
            Listened
          </Button>
          <Button
            variant={filter === "archived" ? "secondary" : "outline"}
            size="sm"
            onClick={() => setFilter("archived")}
          >
            Archived
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {filteredVoicemails.map((voicemail) => (
            <div
              key={voicemail.id}
              className="border rounded-lg p-4 hover:bg-muted/50"
            >
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium">{voicemail.callerName}</h3>
                    {getStatusBadge(voicemail.status)}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {voicemail.phoneNumber}
                  </p>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                    <Clock className="h-3 w-3" />
                    <span>
                      {formatDate(voicemail.date)} at {voicemail.time}
                    </span>
                    <span>•</span>
                    <span>{voicemail.duration}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Play className="h-4 w-4 mr-2" /> Play
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" /> Download
                  </Button>
                  <Button variant="outline" size="sm">
                    <Check className="h-4 w-4 mr-2" /> Mark as{" "}
                    {voicemail.status === "new" ? "Listened" : "Archived"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              {voicemail.transcript && (
                <div className="mt-4 bg-muted/30 p-3 rounded-md">
                  <div className="flex items-center gap-2 mb-1">
                    <MessageSquare className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Transcript</span>
                  </div>
                  <p className="text-sm">{voicemail.transcript}</p>
                </div>
              )}
            </div>
          ))}

          {filteredVoicemails.length === 0 && (
            <div className="text-center py-8">
              <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <h3 className="text-lg font-medium">No voicemails found</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {searchTerm
                  ? "Try a different search term"
                  : "All voicemails have been processed"}
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default VoicemailManager;
