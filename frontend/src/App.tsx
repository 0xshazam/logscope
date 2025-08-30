import { Route, Routes } from "react-router-dom";
import { UserManagement } from "./admin/UserManagement";
import { DashboardLayout } from "./components/DashLayout";
import Analytics from "./pages/Analytics";
import { Dashboard } from "./pages/Dashboard";
import Login from "./pages/Login";
import { Logs } from "./pages/Logs";
import NotFound from "./pages/NotFound";
import { Profile } from "./pages/Profile";
import Register from "./pages/Register";
import { Uploadd } from "./pages/Upload";
import { ThemeProvider } from "./providers/theme-provider";
import { AdminRoute } from "./routes/AdminRoute";
import { RequireAuth } from "./routes/RequiredAuth";

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="logscope-ui-theme">
      <div className="min-h-screen bg-background">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Login />} />
          {/* Protected routes */}
          <Route element={<RequireAuth />}>
            <Route
              path="/dashboard"
              element={
                <DashboardLayout>
                  {" "}
                  <Dashboard />{" "}
                </DashboardLayout>
              }
            />
            <Route
              path="/logs"
              element={
                <DashboardLayout>
                  <Logs />
                </DashboardLayout>
              }
            />
            <Route
              path="/upload"
              element={
                <DashboardLayout>
                  <Uploadd />
                </DashboardLayout>
              }
            />
            <Route
              path="/analytics"
              element={
                <DashboardLayout>
                  <Analytics />
                </DashboardLayout>
              }
            />
            <Route
              path="/profile"
              element={
                <DashboardLayout>
                  <Profile />
                </DashboardLayout>
              }
            />
            {/* <Route
              path="/settings"
              element={
                <DashboardLayout>
                  <Settingss />
                </DashboardLayout>
              }
            /> */}
            <Route element={<AdminRoute />}>
              <Route
                path="/users"
                element={
                  <DashboardLayout>
                    <UserManagement />
                  </DashboardLayout>
                }
              />
            </Route>
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </ThemeProvider>
  );
}

export default App;
