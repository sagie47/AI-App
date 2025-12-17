import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LifeBuoy, Mail, BookOpen, MessageSquare } from "lucide-react";

const Support = () => {
  const navigate = useNavigate();

  return (
    <div className="p-6 md:p-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <LifeBuoy className="h-5 w-5 text-primary" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Help &amp; Support</h1>
          </div>
          <p className="text-sm text-slate-600 max-w-xl">
            Find answers to common questions, learn how to configure your AI call system, or contact our support team.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              window.location.href = "mailto:support@example.com";
            }}
          >
            <Mail className="h-4 w-4 mr-2" />
            Email support
          </Button>
          <Button
            size="sm"
            onClick={() => {
              navigate("/dashboard/onboarding");
            }}
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            Getting started
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h2 className="text-sm font-semibold mb-1">Documentation</h2>
          <p className="text-sm text-slate-600 mb-3">
            Read about configuring assistants, managing calls, and integrating with your existing tools.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              window.open("https://docs.example.com", "_blank");
            }}
          >
            <BookOpen className="h-4 w-4 mr-2" />
            View docs
          </Button>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h2 className="text-sm font-semibold mb-1">Need more help?</h2>
          <p className="text-sm text-slate-600 mb-3">
            If something isn&apos;t working as expected, reach out with details about the call, number, and time.
          </p>
          <Button
            size="sm"
            onClick={() => {
              window.location.href = "mailto:support@example.com?subject=AI%20Call%20System%20Issue";
            }}
          >
            <Mail className="h-4 w-4 mr-2" />
            Contact support
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Support;
