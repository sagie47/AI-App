import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Calendar,
  Download,
  BarChart3,
  PieChart,
  TrendingUp,
  Clock,
  PhoneCall,
  PhoneIncoming,
  PhoneOutgoing,
  PhoneMissed,
} from "lucide-react";

const CallMetrics = () => {
  const [timeRange, setTimeRange] = useState("30days");

  // Mock data for charts - in a real app, this would come from an API
  const callVolumeData = {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    datasets: [
      {
        label: "Incoming Calls",
        data: [18, 25, 20, 30, 22, 15, 10],
      },
      {
        label: "Outgoing Calls",
        data: [12, 15, 10, 18, 20, 8, 5],
      },
    ],
  };

  const callDurationData = {
    labels: ["< 1 min", "1-3 min", "3-5 min", "5-10 min", "> 10 min"],
    datasets: [
      {
        label: "Call Duration",
        data: [15, 30, 25, 20, 10],
      },
    ],
  };

  const callTypeData = {
    labels: ["Inquiries", "Support", "Sales", "Appointments", "Other"],
    datasets: [
      {
        label: "Call Types",
        data: [35, 25, 20, 15, 5],
      },
    ],
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Call Analytics</h2>
          <p className="text-sm text-muted-foreground">
            Analyze your call patterns and performance
          </p>
        </div>
        <div className="flex gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select time range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 days</SelectItem>
              <SelectItem value="30days">Last 30 days</SelectItem>
              <SelectItem value="90days">Last 90 days</SelectItem>
              <SelectItem value="year">Last year</SelectItem>
              <SelectItem value="custom">Custom range</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon">
            <Calendar className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon">
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total Calls
                </p>
                <h3 className="text-2xl font-bold mt-1">1,248</h3>
                <p className="text-sm text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 mr-1" /> +12% from last period
                </p>
              </div>
              <div className="p-2 bg-primary/10 rounded-full">
                <PhoneCall className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Incoming Calls
                </p>
                <h3 className="text-2xl font-bold mt-1">876</h3>
                <p className="text-sm text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 mr-1" /> +8% from last period
                </p>
              </div>
              <div className="p-2 bg-green-100 rounded-full">
                <PhoneIncoming className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Outgoing Calls
                </p>
                <h3 className="text-2xl font-bold mt-1">372</h3>
                <p className="text-sm text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 mr-1" /> +15% from last period
                </p>
              </div>
              <div className="p-2 bg-blue-100 rounded-full">
                <PhoneOutgoing className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Missed Calls
                </p>
                <h3 className="text-2xl font-bold mt-1">42</h3>
                <p className="text-sm text-red-600 flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 mr-1" /> +3% from last period
                </p>
              </div>
              <div className="p-2 bg-red-100 rounded-full">
                <PhoneMissed className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-white">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Call Volume</CardTitle>
                <CardDescription>Number of calls over time</CardDescription>
              </div>
              <Button variant="outline" size="icon">
                <BarChart3 className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center">
              {/* This would be a real chart component in a production app */}
              <div className="text-center text-muted-foreground">
                <BarChart3 className="h-16 w-16 mx-auto mb-2 text-muted" />
                <p>Call volume chart would render here</p>
                <p className="text-xs mt-1">
                  Using real chart library like Chart.js or Recharts
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Call Duration</CardTitle>
                <CardDescription>Distribution of call lengths</CardDescription>
              </div>
              <Button variant="outline" size="icon">
                <Clock className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center">
              {/* This would be a real chart component in a production app */}
              <div className="text-center text-muted-foreground">
                <PieChart className="h-16 w-16 mx-auto mb-2 text-muted" />
                <p>Call duration chart would render here</p>
                <p className="text-xs mt-1">
                  Using real chart library like Chart.js or Recharts
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Call Types</CardTitle>
                <CardDescription>Breakdown by call category</CardDescription>
              </div>
              <Button variant="outline" size="icon">
                <PieChart className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center">
              {/* This would be a real chart component in a production app */}
              <div className="text-center text-muted-foreground">
                <PieChart className="h-16 w-16 mx-auto mb-2 text-muted" />
                <p>Call types chart would render here</p>
                <p className="text-xs mt-1">
                  Using real chart library like Chart.js or Recharts
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Busiest Hours</CardTitle>
                <CardDescription>Call volume by time of day</CardDescription>
              </div>
              <Button variant="outline" size="icon">
                <BarChart3 className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center">
              {/* This would be a real chart component in a production app */}
              <div className="text-center text-muted-foreground">
                <BarChart3 className="h-16 w-16 mx-auto mb-2 text-muted" />
                <p>Busiest hours chart would render here</p>
                <p className="text-xs mt-1">
                  Using real chart library like Chart.js or Recharts
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Call Volume Trends</CardTitle>
          <CardDescription>Long-term call volume patterns</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[400px] flex items-center justify-center">
            {/* This would be a real chart component in a production app */}
            <div className="text-center text-muted-foreground">
              <TrendingUp className="h-16 w-16 mx-auto mb-2 text-muted" />
              <p>Call volume trends chart would render here</p>
              <p className="text-xs mt-1">
                Using real chart library like Chart.js or Recharts
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CallMetrics;
