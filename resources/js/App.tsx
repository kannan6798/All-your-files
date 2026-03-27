import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import LoginPortal from "./pages/LoginPortal";
import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import HostApplicationsPage from "./pages/HostApplicationsPage";
import SuperAdminSettings from "./pages/SuperAdminSettings";
import HostAdminDashboard from "./pages/HostAdminDashboard";
import HostCategoriesPage from "./pages/HostCategoriesPage";
import HostUsersPage from "./pages/HostUsersPage";
import HostMappingPage from "./pages/HostMappingPage";
import HostAuditPage from "./pages/HostAuditPage";
import SuperAdminProfile from "./pages/SuperAdminProfile";
import HostAdminProfile from "./pages/HostAdminProfile";
import NotFound from "./pages/NotFound";

import ProtectedRoute from "./components/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
     <BrowserRouter>
  <Routes>
    {/* Public Route */}
    <Route path="/" element={<LoginPortal />} />

    {/* All Protected Routes - Wrapped under ONE ProtectedRoute */}
    <Route element={<ProtectedRoute />}>
      {/* Super Admin Routes */}
      <Route path="/super-admin" element={<SuperAdminDashboard />} />
      <Route path="/super-admin-profile" element={<SuperAdminProfile />} />
      <Route path="/super-admin/hosts" element={<HostApplicationsPage />} />
      <Route path="/super-admin/settings" element={<SuperAdminSettings />} />

      {/* Host Admin Routes */}
      <Route path="/host" element={<HostAdminDashboard />} />
      <Route path="/host/categories" element={<HostCategoriesPage />} />
      <Route path="/host/users" element={<HostUsersPage />} />
      <Route path="/host/mapping" element={<HostMappingPage />} />
      <Route path="/host/audit" element={<HostAuditPage />} />
      <Route path="/host/profile" element={<HostAdminProfile />} />
    </Route>

    {/* Catch-all */}
    <Route path="*" element={<NotFound />} />
  </Routes>
</BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;