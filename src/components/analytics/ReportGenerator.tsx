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
import { Input } from "@/components/ui/input";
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
  Download,
  FileText,
  Mail,
  Clock,
  BarChart3,
  Check,
  Loader2,
} from "lucide-react";

const ReportGenerator = () => {
  const [reportType, setReportType] = useState("call-summary");
  const [dateRange, setDateRange] = useState("last-30-days");
  const [format, setFormat] = useState("pdf");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedReports, setGeneratedReports] = useState([
    {
      id: "1",
      name: "Monthly Call Summary - May 2023",
      type: "call-summary",
      date: "2023-06-01",
      format: "pdf",
      size: "1.2 MB",
    },
    {
      id: "2",
      name: "Performance Analytics - Q1 2023",
      type: "performance",
      date: "2023-04-05",
      format: "xlsx",
      size: "3.5 MB",
    },
    {
      id: "3",
      name: "Customer Insights Report - April 2023",
      type: "customer-insights",
      date: "2023-05-10",
      format: "pdf",
      size: "2.8 MB",
    },
  ]);

  const handleGenerateReport = () => {
    setIsGenerating(true);
    // Simulate report generation
    setTimeout(() => {
      setIsGenerating(false);
      const newReport = {
        id: `${Date.now()}`,
        name: `${getReportTypeName(reportType)} - ${new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}`,
        type: reportType,
        date: new Date().toISOString().split("T")[0],
        format: format,
        size: `${(Math.random() * 5 + 0.5).toFixed(1)} MB`,
      };
      setGeneratedReports([newReport, ...generatedReports]);
    }, 2000);
  };

  const getReportTypeName = (type: string) => {
    switch (type) {
      case "call-summary":
        return "Call Summary Report";
      case "performance":
        return "Performance Analytics";
      case "customer-insights":
        return "Customer Insights Report";
      case "agent-performance":
        return "Agent Performance Report";
      case "call-transcripts":
        return "Call Transcripts";
      default:
        return "Custom Report";
    }
  };

  const getReportIcon = (type: string) => {
    switch (type) {
      case "call-summary":
        return <FileText className="h-5 w-5 text-blue-600" />;
      case "performance":
        return <BarChart3 className="h-5 w-5 text-green-600" />;
      case "customer-insights":
        return <BarChart3 className="h-5 w-5 text-purple-600" />;
      case "agent-performance":
        return <BarChart3 className="h-5 w-5 text-orange-600" />;
      case "call-transcripts":
        return <FileText className="h-5 w-5 text-gray-600" />;
      default:
        return <FileText className="h-5 w-5 text-gray-600" />;
    }
  };

  const getFormatIcon = (format: string) => {
    switch (format) {
      case "pdf":
        return <FileText className="h-4 w-4 text-red-500" />;
      case "xlsx":
        return <FileText className="h-4 w-4 text-green-500" />;
      case "csv":
        return <FileText className="h-4 w-4 text-blue-500" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Generate Reports</CardTitle>
          <CardDescription>
            Create custom reports based on your call data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="report-type">Report Type</Label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger id="report-type">
                  <SelectValue placeholder="Select report type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="call-summary">
                    Call Summary Report
                  </SelectItem>
                  <SelectItem value="performance">
                    Performance Analytics
                  </SelectItem>
                  <SelectItem value="customer-insights">
                    Customer Insights Report
                  </SelectItem>
                  <SelectItem value="agent-performance">
                    Agent Performance Report
                  </SelectItem>
                  <SelectItem value="call-transcripts">
                    Call Transcripts
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="date-range">Date Range</Label>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger id="date-range">
                  <SelectValue placeholder="Select date range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="last-7-days">Last 7 days</SelectItem>
                  <SelectItem value="last-30-days">Last 30 days</SelectItem>
                  <SelectItem value="last-90-days">Last 90 days</SelectItem>
                  <SelectItem value="this-month">This month</SelectItem>
                  <SelectItem value="last-month">Last month</SelectItem>
                  <SelectItem value="custom">Custom range</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {dateRange === "custom" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="start-date">Start Date</Label>
                  <div className="flex">
                    <Input id="start-date" type="date" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end-date">End Date</Label>
                  <div className="flex">
                    <Input id="end-date" type="date" />
                  </div>
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label htmlFor="report-format">Format</Label>
              <Select value={format} onValueChange={setFormat}>
                <SelectTrigger id="report-format">
                  <SelectValue placeholder="Select format" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pdf">PDF Document</SelectItem>
                  <SelectItem value="xlsx">Excel Spreadsheet</SelectItem>
                  <SelectItem value="csv">CSV File</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="report-name">Report Name (Optional)</Label>
              <Input id="report-name" placeholder="Enter custom report name" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Delivery Options</Label>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="email-report"
                className="rounded border-gray-300"
              />
              <Label htmlFor="email-report" className="text-sm font-normal">
                Email report when ready
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="schedule-report"
                className="rounded border-gray-300"
              />
              <Label htmlFor="schedule-report" className="text-sm font-normal">
                Schedule recurring report
              </Label>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-between border-t pt-6">
          <Button variant="outline">
            <Clock className="h-4 w-4 mr-2" /> Schedule for Later
          </Button>
          <Button onClick={handleGenerateReport} disabled={isGenerating}>
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Generating...
              </>
            ) : (
              <>
                <FileText className="h-4 w-4 mr-2" /> Generate Report
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Generated Reports</CardTitle>
          <CardDescription>
            Access and download your previously generated reports
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {generatedReports.map((report) => (
              <div
                key={report.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-muted">
                    {getReportIcon(report.type)}
                  </div>
                  <div>
                    <h3 className="font-medium">{report.name}</h3>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>{new Date(report.date).toLocaleDateString()}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        {getFormatIcon(report.format)}
                        {report.format.toUpperCase()}
                      </span>
                      <span>•</span>
                      <span>{report.size}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Mail className="h-4 w-4 mr-2" /> Email
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" /> Download
                  </Button>
                </div>
              </div>
            ))}

            {generatedReports.length === 0 && (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <h3 className="text-lg font-medium">
                  No reports generated yet
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Generate your first report to see it here
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Scheduled Reports</CardTitle>
          <CardDescription>
            Manage your recurring report schedules
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-muted">
                  <Clock className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-medium">Weekly Call Summary</h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>Every Monday at 9:00 AM</span>
                    <span>•</span>
                    <span>PDF</span>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-green-600">
                      <Check className="h-3 w-3" /> Active
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  Edit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-red-500 hover:text-red-700"
                >
                  Disable
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-muted">
                  <Clock className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-medium">Monthly Performance Report</h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>1st of every month at 8:00 AM</span>
                    <span>•</span>
                    <span>Excel</span>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-green-600">
                      <Check className="h-3 w-3" /> Active
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  Edit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-red-500 hover:text-red-700"
                >
                  Disable
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="border-t pt-6">
          <Button className="w-full sm:w-auto">
            <Clock className="h-4 w-4 mr-2" /> Create New Scheduled Report
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default ReportGenerator;
