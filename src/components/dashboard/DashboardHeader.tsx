import React from "react";
import { Bell, Search, Settings, User } from "lucide-react";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Badge } from "../ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { useUser, useAuth } from "@clerk/clerk-react";

interface DashboardHeaderProps {
  userAvatar?: string;
  notificationCount?: number;
  onSearchChange?: (value: string) => void;
  onNotificationsClick?: () => void;
  onSettingsClick?: () => void;
  onProfileClick?: () => void;
  onLogoutClick?: () => void;
  scrolled?: boolean;
}

const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  userAvatar = "",
  scrolled = false,
  notificationCount = 3,
  onSearchChange = () => {},
  onNotificationsClick = () => {},
  onSettingsClick = () => {},
  onProfileClick = () => {},
  onLogoutClick = () => {},
}) => {
  const { user } = useUser();
  const { signOut } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut();
      // Clerk handles navigation automatically
    } catch (error) {
      console.error("Unexpected error during sign out:", error);
    }
  };

  const getUserInitials = (email: string) => {
    return email.split('@')[0].slice(0, 2).toUpperCase();
  };

  const getUserDisplayName = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    return user?.emailAddresses?.[0]?.emailAddress?.split('@')[0] || 'User';
  };

  return (
    <header className={`w-full h-20 px-6 flex items-center justify-between transition-all duration-500 ease-apple-ease ${
      scrolled
        ? "bg-white/80 backdrop-blur-xl border-b border-zinc-200/50 shadow-sm"
        : "bg-transparent border-b border-transparent"
    }`}>
      <div className="flex items-center w-1/3">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-zinc-400 h-4 w-4" />
          <input
            className={`w-full pl-11 pr-4 py-2.5 rounded-full border transition-all outline-none text-sm placeholder:text-zinc-400 ${
              scrolled
                ? "bg-zinc-100/50 border-zinc-200/50 focus:bg-white focus:ring-2 focus:ring-zinc-100 focus:border-zinc-300"
                : "bg-white border-zinc-200 shadow-sm focus:ring-2 focus:ring-white/50"
            }`}
            placeholder="Search calls, appointments..."
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          className="relative p-2.5 rounded-full text-zinc-500 hover:bg-zinc-100 transition-colors"
          onClick={onNotificationsClick}
        >
          <Bell className="h-5 w-5" />
          {notificationCount > 0 && (
            <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
          )}
        </button>
        <button
          className="p-2.5 rounded-full text-zinc-500 hover:bg-zinc-100 transition-colors"
          onClick={onSettingsClick}
        >
          <Settings className="h-5 w-5" />
        </button>
        <div className="h-8 w-px bg-zinc-200 mx-2"></div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-3 pl-2 pr-1 py-1 rounded-full hover:bg-zinc-50 transition-colors">
              <span className="font-medium text-sm text-zinc-700">{getUserDisplayName()}</span>
              <Avatar className="h-9 w-9 border border-zinc-200">
                <AvatarImage src={user?.imageUrl || userAvatar} alt={user?.emailAddresses?.[0]?.emailAddress} />
                <AvatarFallback className="bg-zinc-900 text-white font-medium text-xs">
                  {user?.emailAddresses?.[0]?.emailAddress ? getUserInitials(user.emailAddresses[0].emailAddress) : '??'}
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onProfileClick}>
              <User className="mr-2 h-4 w-4" />
              <span>Profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onSettingsClick}>
              <Settings className="mr-2 h-4 w-4" />
              <span>Settings</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>Log out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

export default DashboardHeader;
