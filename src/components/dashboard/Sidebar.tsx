import React from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  Compass,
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
import { useAuth } from "@clerk/clerk-react";

interface NavItemProps {
  to: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
}

const NavItem = ({ to, icon, label, active = false }: NavItemProps) => {
  return (
    <Link to={to} className="block mb-1">
      <div className={cn(
        "sidebar-nav-item flex items-center",
        active ? "sidebar-nav-item-active" : "sidebar-nav-item-inactive"
      )}>
        {icon}
        <span>{label}</span>
      </div>
    </Link>
  );
};

interface SidebarProps {
  className?: string;
}

const Sidebar = ({ className = "" }: SidebarProps) => {
  const { signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
    // Clerk handles navigation automatically
  };
  return (
    <div className={cn("sidebar-container", className)}>
      <div className="flex items-center gap-3 px-2 py-6 mb-2">
        <div className="h-10 w-10 rounded-2xl bg-zinc-900 flex items-center justify-center shadow-lg shadow-zinc-900/20">
          <PhoneCall className="h-5 w-5 text-white" />
        </div>
        <h1 className="text-lg font-bold tracking-tight text-zinc-900 font-display">Vexal AI</h1>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto py-4">
        <NavItem
          to="/dashboard"
          icon={<LayoutDashboard size={20} />}
          label="Dashboard"
          active={window.location.pathname === "/dashboard"}
        />
        <NavItem
          to="/dashboard/onboarding"
          icon={<Compass size={20} />}
          label="Onboarding"
          active={window.location.pathname.includes("/dashboard/onboarding")}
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

      <div className="mt-auto pt-4 space-y-1 border-t border-zinc-100">
        <NavItem
          to="/dashboard/support"
          icon={<HelpCircle size={20} />}
          label="Help & Support"
          active={window.location.pathname.includes("/dashboard/support")}
        />
        <button
          className="sidebar-nav-item flex items-center text-red-600 hover:bg-red-50 hover:text-red-700 w-full"
          onClick={handleLogout}
        >
          <LogOut size={20} />
          <span>Log Out</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
