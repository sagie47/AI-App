import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  PhoneCall,
  Settings,
  Link2,
  BarChart3,
  Bell,
  LogOut,
  HelpCircle,
  CreditCard,
} from "lucide-react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";
import { supabase } from "@/lib/supabase";

interface NavItemProps {
  to: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
}

const NavItem = ({ to, icon, label, active = false }: NavItemProps) => {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Link to={to}>
            <Button
              variant={active ? "secondary" : "ghost"}
              className={cn(
                "w-full justify-start gap-3 px-3",
                active ? "font-medium" : "font-normal",
              )}
            >
              {icon}
              <span>{label}</span>
            </Button>
          </Link>
        </TooltipTrigger>
        <TooltipContent side="right">{label}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

interface SidebarProps {
  className?: string;
}

const Sidebar = ({ className = "" }: SidebarProps) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/signin");
  };
  return (
    <div
      className={cn(
        "flex flex-col h-full w-[280px] bg-background border-r p-4",
        className,
      )}
    >
      <div className="flex items-center gap-2 px-2 py-4">
        <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
          <PhoneCall className="h-4 w-4 text-primary-foreground" />
        </div>
        <h1 className="text-xl font-bold">AI Call System</h1>
      </div>

      <Separator className="my-4" />

      <nav className="space-y-1 flex-1">
        <NavItem
          to="/dashboard"
          icon={<LayoutDashboard size={20} />}
          label="Dashboard"
          active={window.location.pathname === "/dashboard"}
        />
        <NavItem
          to="/dashboard/calls"
          icon={<PhoneCall size={20} />}
          label="Call Management"
          active={window.location.pathname.includes("/dashboard/calls")}
        />
        <NavItem
          to="/dashboard/ai-config"
          icon={<Settings size={20} />}
          label="AI Configuration"
          active={window.location.pathname.includes("/dashboard/ai-config")}
        />
        <NavItem
          to="/dashboard/integrations"
          icon={<Link2 size={20} />}
          label="Integration Hub"
          active={window.location.pathname.includes("/dashboard/integrations")}
        />
        <NavItem
          to="/dashboard/analytics"
          icon={<BarChart3 size={20} />}
          label="Analytics"
          active={window.location.pathname.includes("/dashboard/analytics")}
        />
        <NavItem
          to="/dashboard/notifications"
          icon={<Bell size={20} />}
          label="Notifications"
          active={window.location.pathname.includes("/dashboard/notifications")}
        />
        <NavItem
          to="/dashboard/subscriptions"
          icon={<CreditCard size={20} />}
          label="Subscriptions"
          active={window.location.pathname.includes("/dashboard/subscriptions")}
        />
      </nav>

      <div className="mt-auto space-y-1">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 px-3"
          onClick={() => {}}
        >
          <HelpCircle size={20} />
          <span>Help & Support</span>
        </Button>
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 px-3 text-red-500 hover:text-red-500"
          onClick={handleLogout}
        >
          <LogOut size={20} />
          <span>Log Out</span>
        </Button>
      </div>
    </div>
  );
};

export default Sidebar;