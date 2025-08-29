import { useState, type ReactNode } from "react";
import { Sidebar } from "./SideBar";
import { TopNavbar } from "./TopNavBar";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  return (
    // <SidebarProvider>
      <div className="min-h-screen bg-background">
        <Sidebar isCollapsed={isSidebarCollapsed} onToggle={toggleSidebar} />
        <div className={isSidebarCollapsed ? "lg:pl-16" : "lg:pl-64"}>
          <TopNavbar onSidebarToggle={toggleSidebar} />
          <main className="py-6 px-4 sm:px-6 lg:px-8">{children}</main>
        </div>
      </div>
    // </SidebarProvider>
  );
}
