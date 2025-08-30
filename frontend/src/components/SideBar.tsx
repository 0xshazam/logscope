import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import {
  BarChart3,
  ChevronLeft,
  FileText,
  LayoutDashboard,
  Upload,
  User,
  Users,
  X,
} from "lucide-react";
import { useEffect } from "react";
import { NavLink } from "react-router-dom";

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  isMobileOpen: boolean;
  onMobileToggle: () => void;
}

export function Sidebar({
  isCollapsed,
  onToggle,
  isMobileOpen,
  onMobileToggle,
}: SidebarProps) {
  const { user } = useAuth();

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Logs", href: "/logs", icon: FileText },
    { name: "Upload", href: "/upload", icon: Upload },
    { name: "Analytics", href: "/analytics", icon: BarChart3 },
    ...(user?.roles.includes("ADMIN")
      ? [{ name: "Users", href: "/users", icon: Users }]
      : []),
    { name: "Profile", href: "/profile", icon: User },
  ];

  // Close mobile sidebar when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const sidebar = document.getElementById("mobile-sidebar");
      const target = event.target as Node;

      if (isMobileOpen && sidebar && !sidebar.contains(target)) {
        onMobileToggle();
      }
    };

    if (isMobileOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [isMobileOpen, onMobileToggle]);

  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onMobileToggle}
        />
      )}

      {/* Desktop Sidebar */}
      <div
        className={cn(
          "hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:flex-col transition-all duration-300",
          isCollapsed ? "lg:w-16" : "lg:w-64"
        )}
      >
        <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-border bg-card px-6 pb-4">
          {/* Logo Section */}
          <div className="flex h-16 shrink-0 items-center justify-between">
            {!isCollapsed && (
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-lg overflow-hidden justify-center">
                  <img
                    src="/logo.png"
                    alt="LogScope Logo"
                    className="w-10 h-10 object-contain"
                  />
                </div>
                <h1 className="text-xl font-bold text-foreground ml-2">
                  LogScope
                </h1>
              </div>
            )}
            {isCollapsed && (
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center mx-auto">
                <BarChart3 className="w-5 h-5 text-primary" />
              </div>
            )}
          </div>

          <Separator />

          {/* Navigation */}
          <nav className="flex flex-1 flex-col">
            <ul role="list" className="flex flex-1 flex-col gap-y-7">
              <li>
                <ul role="list" className="-mx-2 space-y-1">
                  {navigation.map((item) => (
                    <li key={item.name}>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <NavLink
                              to={item.href}
                              className={({ isActive }) =>
                                cn(
                                  "group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-medium transition-colors",
                                  isActive
                                    ? "bg-primary text-primary-foreground"
                                    : "text-muted-foreground hover:text-foreground hover:bg-muted",
                                  isCollapsed && "justify-center"
                                )
                              }
                            >
                              <item.icon className="h-5 w-5 shrink-0" />
                              {!isCollapsed && item.name}
                            </NavLink>
                          </TooltipTrigger>
                          {isCollapsed && (
                            <TooltipContent side="right">
                              <p>{item.name}</p>
                            </TooltipContent>
                          )}
                        </Tooltip>
                      </TooltipProvider>
                    </li>
                  ))}
                </ul>
              </li>
            </ul>
          </nav>

          {/* Collapse Toggle */}
          <div className="mt-auto">
            <Separator className="mb-4" />
            <Button
              variant="ghost"
              size="sm"
              onClick={onToggle}
              className={cn(
                "w-full justify-start",
                isCollapsed && "justify-center px-2"
              )}
            >
              <ChevronLeft
                className={cn(
                  "h-4 w-4 transition-transform",
                  isCollapsed && "rotate-180"
                )}
              />
              {!isCollapsed && <span className="ml-2">Collapse</span>}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar */}
      <div
        id="mobile-sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col w-64 bg-card border-r border-border transition-transform duration-300 lg:hidden",
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex grow flex-col gap-y-5 overflow-y-auto px-6 pb-4">
          {/* Mobile Header with Close Button */}
          <div className="flex h-16 shrink-0 items-center justify-between">
            <div className="flex items-center">
              <div className="w-10 h-10 rounded-lg overflow-hidden justify-center">
                <img
                  src="/logo.png"
                  alt="LogScope Logo"
                  className="w-10 h-10 object-contain"
                />
              </div>
              <h1 className="text-xl font-bold text-foreground ml-2">
                LogScope
              </h1>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onMobileToggle}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <Separator />

          {/* Mobile Navigation */}
          <nav className="flex flex-1 flex-col">
            <ul role="list" className="flex flex-1 flex-col gap-y-7">
              <li>
                <ul role="list" className="-mx-2 space-y-1">
                  {navigation.map((item) => (
                    <li key={item.name}>
                      <NavLink
                        to={item.href}
                        onClick={onMobileToggle} // Close mobile sidebar when navigating
                        className={({ isActive }) =>
                          cn(
                            "group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-medium transition-colors",
                            isActive
                              ? "bg-primary text-primary-foreground"
                              : "text-muted-foreground hover:text-foreground hover:bg-muted"
                          )
                        }
                      >
                        <item.icon className="h-5 w-5 shrink-0" />
                        {item.name}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </>
  );
}
