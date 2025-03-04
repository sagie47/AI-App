import React from "react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";
import {
  Phone,
  Calendar,
  MessageSquare,
  Settings,
  RefreshCw,
} from "lucide-react";

interface QuickActionsProps {
  actions?: Array<{
    icon: React.ReactNode;
    label: string;
    onClick: () => void;
    tooltip: string;
  }>;
}

const QuickActions = ({ actions }: QuickActionsProps) => {
  const defaultActions = [
    {
      icon: <Phone className="h-5 w-5" />,
      label: "Return Call",
      onClick: () => console.log("Return call clicked"),
      tooltip: "Return a missed call",
    },
    {
      icon: <Calendar className="h-5 w-5" />,
      label: "Schedule",
      onClick: () => console.log("Schedule clicked"),
      tooltip: "Schedule a new appointment",
    },
    {
      icon: <MessageSquare className="h-5 w-5" />,
      label: "Send Message",
      onClick: () => console.log("Send message clicked"),
      tooltip: "Send a message to a client",
    },
    {
      icon: <Settings className="h-5 w-5" />,
      label: "AI Settings",
      onClick: () => console.log("AI settings clicked"),
      tooltip: "Configure AI response settings",
    },
    {
      icon: <RefreshCw className="h-5 w-5" />,
      label: "Sync",
      onClick: () => console.log("Sync clicked"),
      tooltip: "Sync with integrated services",
    },
  ];

  const displayActions = actions || defaultActions;

  return (
    <Card className="p-4 bg-white shadow-sm w-full">
      <div className="flex flex-col space-y-2">
        <h3 className="text-lg font-medium mb-2">Quick Actions</h3>
        <div className="flex flex-wrap gap-2">
          <TooltipProvider>
            {displayActions.map((action, index) => (
              <Tooltip key={index}>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    className="flex items-center gap-2 px-3 py-2 h-auto"
                    onClick={action.onClick}
                  >
                    {action.icon}
                    <span>{action.label}</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{action.tooltip}</p>
                </TooltipContent>
              </Tooltip>
            ))}
          </TooltipProvider>
        </div>
      </div>
    </Card>
  );
};

export default QuickActions;
