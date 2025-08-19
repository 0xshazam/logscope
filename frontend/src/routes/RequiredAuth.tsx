import { useAuth } from "@/context/AuthContext";
import { Navigate, Outlet } from "react-router-dom";

export function RequireAuth() {
  const { user, isLoading } = useAuth();

  //loading
  if (isLoading) {
    return <div></div>;
  }

  //no user, redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  //user exists we render the nested routes
  return <Outlet />;
}
