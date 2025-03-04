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
  ThumbsUp,
  MessageSquare,
  Zap,
  Brain,
} from "lucide-react";

const PerformanceMetrics = () => {
  const [timeRange, setTimeRange] = useState("30days");

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">AI Performance Metrics</h2>
          <p className="text-sm text-muted-foreground">
            Measure how well your AI is handling calls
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
                  Resolution Rate
                </p>
                <h3 className="text-2xl font-bold mt-1">92%</h3>
                <p className="text-sm text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 mr-1" /> +5% from last period
                </p>
              </div>
              <div className="p-2 bg-green-100 rounded-full">
                <ThumbsUp className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Avg. Response Time
                </p>
                <h3 className="text-2xl font-bold mt-1">1.2s</h3>
                <p className="text-sm text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 mr-1" /> -0.3s from last period
                </p>
              </div>
              <div className="p-2 bg-blue-100 rounded-full">
                <Zap className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Satisfaction Score
                </p>
                <h3 className="text-2xl font-bold mt-1">4.8/5</h3>
                <p className="text-sm text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 mr-1" /> +0.2 from last period
                </p>
              </div>
              <div className="p-2 bg-yellow-100 rounded-full">
                <ThumbsUp className="h-5 w-5 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Human Handoff Rate
                </p>
                <h3 className="text-2xl font-bold mt-1">8%</h3>
                <p className="text-sm text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 mr-1" /> -2% from last period
                </p>
              </div>
              <div className="p-2 bg-purple-100 rounded-full">
                <MessageSquare className="h-5 w-5 text-purple-600" />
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
                <CardTitle>Resolution Rate Over Time</CardTitle>
                <CardDescription>
                  Percentage of calls resolved by AI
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
                <p>Resolution rate chart would render here</p>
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
                <CardTitle>Response Time Distribution</CardTitle>
                <CardDescription>AI response time in seconds</CardDescription>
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
                <BarChart3 className="h-16 w-16 mx-auto mb-2 text-muted" />
                <p>Response time chart would render here</p>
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
                <CardTitle>Handoff Reasons</CardTitle>
                <CardDescription>
                  Why calls were transferred to humans
                </CardDescription>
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
                <p>Handoff reasons chart would render here</p>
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
                <CardTitle>AI Confidence Scores</CardTitle>
                <CardDescription>
                  AI confidence in understanding callers
                </CardDescription>
              </div>
              <Button variant="outline" size="icon">
                <Brain className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center">
              {/* This would be a real chart component in a production app */}
              <div className="text-center text-muted-foreground">
                <BarChart3 className="h-16 w-16 mx-auto mb-2 text-muted" />
                <p>AI confidence chart would render here</p>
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
          <CardTitle>Performance by Call Type</CardTitle>
          <CardDescription>
            How AI performs across different call categories
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b text-left text-xs font-medium text-muted-foreground">
                  <th className="p-3">Call Type</th>
                  <th className="p-3">Volume</th>
                  <th className="p-3">Avg. Duration</th>
                  <th className="p-3">Resolution Rate</th>
                  <th className="p-3">Satisfaction</th>
                  <th className="p-3">Handoff Rate</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b hover:bg-muted/50">
                  <td className="p-3 font-medium">General Inquiries</td>
                  <td className="p-3">452</td>
                  <td className="p-3">2:15</td>
                  <td className="p-3">96%</td>
                  <td className="p-3">4.9/5</td>
                  <td className="p-3">4%</td>
                </tr>
                <tr className="border-b hover:bg-muted/50">
                  <td className="p-3 font-medium">Technical Support</td>
                  <td className="p-3">287</td>
                  <td className="p-3">4:30</td>
                  <td className="p-3">85%</td>
                  <td className="p-3">4.6/5</td>
                  <td className="p-3">15%</td>
                </tr>
                <tr className="border-b hover:bg-muted/50">
                  <td className="p-3 font-medium">Appointment Scheduling</td>
                  <td className="p-3">325</td>
                  <td className="p-3">3:10</td>
                  <td className="p-3">94%</td>
                  <td className="p-3">4.8/5</td>
                  <td className="p-3">6%</td>
                </tr>
                <tr className="border-b hover:bg-muted/50">
                  <td className="p-3 font-medium">Billing Questions</td>
                  <td className="p-3">184</td>
                  <td className="p-3">3:45</td>
                  <td className="p-3">88%</td>
                  <td className="p-3">4.5/5</td>
                  <td className="p-3">12%</td>
                </tr>
                <tr className="hover:bg-muted/50">
                  <td className="p-3 font-medium">Sales Inquiries</td>
                  <td className="p-3">156</td>
                  <td className="p-3">5:20</td>
                  <td className="p-3">90%</td>
                  <td className="p-3">4.7/5</td>
                  <td className="p-3">10%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PerformanceMetrics;
