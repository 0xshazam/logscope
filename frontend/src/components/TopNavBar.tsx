import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/providers/theme-provider";
import { Menu, Monitor, Moon, Sun, User2 } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSidebar } from "./ui/sidebar";

interface TopNavbarProps {
  onSidebarToggle: () => void;
}

// Define page names mapping for better display
const pageNameMapping: Record<string, string> = {
  dashboard: "Dashboard",
  logs: "Logs",
  upload: "Upload",
  profile: "Profile",
  settings: "Settings",
  // Add more mappings as needed
};

export function TopNavbar({ onSidebarToggle }: TopNavbarProps) {
  const { setTheme } = useTheme();
  const location = useLocation();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { toggleSidebar } = useSidebar();

  const getCurrentPageName = () => {
    const pathSegments = location.pathname.split("/").filter(Boolean);

    // If no segments or empty, default to Dashboard
    if (pathSegments.length === 0) {
      return "Dashboard";
    }

    // Get the last segment (current page)
    const currentSegment = pathSegments[pathSegments.length - 1];

    // Return mapped name or capitalize the segment
    return (
      pageNameMapping[currentSegment] ||
      currentSegment.charAt(0).toUpperCase() + currentSegment.slice(1)
    );
  };

  const currentPageName = getCurrentPageName();

  return (
    <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
      <Button
        variant="ghost"
        size="icon"
        onClick={onSidebarToggle}
        className="lg:hidden"
      >
        {/* <SidebarTrigger /> */}
        <Menu className="h-5 w-5" onClick={toggleSidebar} />

        <span className="sr-only">Toggle sidebar</span>
      </Button>

      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
        <div className="flex flex-1 items-center gap-x-4">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbPage className="font-semibold text-foreground">
                  {currentPageName}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div className="flex items-center gap-x-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                <span className="sr-only">Toggle theme</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setTheme("light")}>
                <Sun className="mr-2 h-4 w-4" />
                Light
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme("dark")}>
                <Moon className="mr-2 h-4 w-4" />
                Dark
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme("system")}>
                <Monitor className="mr-2 h-4 w-4" />
                System
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <User2 className="h-5 w-5 rotate-0 scale-100 transition-all " />
                <span className="sr-only">User menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => navigate("/profile")}>
                Account
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => logout()}>
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
