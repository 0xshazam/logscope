import { useAuth } from "@/context/AuthContext";
import { Navigate, Outlet } from "react-router-dom";

export function AdminRoute() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div></div>;
  }

  // If not logged in, redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If logged in but not admin, redirect or show "Access denied"
  if (!user.roles.includes("ADMIN")) {
    return <Navigate to="/dashboard" replace />;
    // Or return <div>Access Denied</div>;
  }

  // Otherwise render child routes
  return <Outlet />;
}
