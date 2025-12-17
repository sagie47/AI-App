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
  MessageSquare,
  Users,
  MapPin,
  Clock,
} from "lucide-react";

const CustomerInsights = () => {
  const [timeRange, setTimeRange] = useState("30days");

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Customer Insights</h2>
          <p className="text-sm text-muted-foreground">
            Understand your caller demographics and behavior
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
                  Unique Callers
                </p>
                <h3 className="text-2xl font-bold mt-1">842</h3>
                <p className="text-sm text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 mr-1" /> +15% from last period
                </p>
              </div>
              <div className="p-2 bg-blue-100 rounded-full">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Repeat Callers
                </p>
                <h3 className="text-2xl font-bold mt-1">28%</h3>
                <p className="text-sm text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 mr-1" /> +3% from last period
                </p>
              </div>
              <div className="p-2 bg-purple-100 rounded-full">
                <Users className="h-5 w-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Avg. Call Frequency
                </p>
                <h3 className="text-2xl font-bold mt-1">1.4</h3>
                <p className="text-sm text-muted-foreground flex items-center mt-1">
                  calls per customer
                </p>
              </div>
              <div className="p-2 bg-green-100 rounded-full">
                <Clock className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Top Call Reason
                </p>
                <h3 className="text-xl font-bold mt-1">Appointments</h3>
                <p className="text-sm text-muted-foreground flex items-center mt-1">
                  35% of all calls
                </p>
              </div>
              <div className="p-2 bg-yellow-100 rounded-full">
                <MessageSquare className="h-5 w-5 text-yellow-600" />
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
                <CardTitle>Caller Demographics</CardTitle>
                <CardDescription>Age and gender distribution</CardDescription>
              </div>
              <Button variant="outline" size="icon">
                <Users className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center">
              {/* This would be a real chart component in a production app */}
              <div className="text-center text-muted-foreground">
                <BarChart3 className="h-16 w-16 mx-auto mb-2 text-muted" />
                <p>Demographics chart would render here</p>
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
                <CardTitle>Geographic Distribution</CardTitle>
                <CardDescription>Caller locations by region</CardDescription>
              </div>
              <Button variant="outline" size="icon">
                <MapPin className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center">
              {/* This would be a real chart component in a production app */}
              <div className="text-center text-muted-foreground">
                <MapPin className="h-16 w-16 mx-auto mb-2 text-muted" />
                <p>Geographic map would render here</p>
                <p className="text-xs mt-1">
                  Using real map library like Leaflet or Google Maps
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Call Reasons</CardTitle>
                <CardDescription>Why customers are calling</CardDescription>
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
                <p>Call reasons chart would render here</p>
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
                <CardTitle>Customer Sentiment</CardTitle>
                <CardDescription>
                  Sentiment analysis from call transcripts
                </CardDescription>
              </div>
              <Button variant="outline" size="icon">
                <TrendingUp className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center">
              {/* This would be a real chart component in a production app */}
              <div className="text-center text-muted-foreground">
                <TrendingUp className="h-16 w-16 mx-auto mb-2 text-muted" />
                <p>Sentiment analysis chart would render here</p>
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
          <CardTitle>Common Topics & Keywords</CardTitle>
          <CardDescription>
            Frequently mentioned topics in call transcripts
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {[
              { text: "Appointment", count: 245 },
              { text: "Schedule", count: 198 },
              { text: "Pricing", count: 156 },
              { text: "Service", count: 142 },
              { text: "Support", count: 128 },
              { text: "Technical", count: 112 },
              { text: "Billing", count: 98 },
              { text: "Account", count: 87 },
              { text: "Hours", count: 76 },
              { text: "Location", count: 72 },
              { text: "Payment", count: 68 },
              { text: "Question", count: 65 },
              { text: "Information", count: 62 },
              { text: "Problem", count: 58 },
              { text: "Help", count: 54 },
              { text: "Availability", count: 52 },
              { text: "Consultation", count: 48 },
              { text: "Reschedule", count: 45 },
              { text: "Cancel", count: 42 },
              { text: "Upgrade", count: 38 },
            ].map((topic) => {
              // Calculate size based on count (larger count = larger tag)
              const size = Math.max(
                1,
                Math.min(4, Math.floor(topic.count / 50)),
              );
              const sizeClasses = [
                "text-sm px-2 py-1",
                "text-base px-3 py-1",
                "text-lg px-3 py-2",
                "text-xl px-4 py-2",
              ];

              return (
                <div
                  key={topic.text}
                  className={`${sizeClasses[size - 1]} bg-muted rounded-full hover:bg-muted/80 cursor-pointer transition-colors`}
                >
                  {topic.text}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CustomerInsights;
