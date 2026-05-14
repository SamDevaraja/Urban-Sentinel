import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AppLayout } from "@/components/AppLayout";
import { HardwareWatcher } from "@/components/HardwareWatcher";

import Index from "./pages/Index";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";

import CitizenDashboard from "./pages/citizen/Dashboard";
import ReportIssue from "./pages/citizen/ReportIssue";
import MyReports from "./pages/citizen/MyReports";
import IssueDetail from "./pages/citizen/IssueDetail";

import AuthorityDashboard from "./pages/authority/Dashboard";
import AllIssues from "./pages/authority/AllIssues";
import AuthorityIssueDetail from "./pages/authority/IssueDetail";
import Surveillance from "./pages/authority/Surveillance";

import CityMap from "./pages/shared/CityMap";
import Notifications from "./pages/shared/Notifications";
import Alerts from "./pages/shared/Alerts";
import Environment from "./pages/shared/Environment";
import Schemes from "./pages/shared/Schemes";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <HardwareWatcher />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />

            {/* Citizen */}
            <Route element={<ProtectedRoute role="CITIZEN"><AppLayout /></ProtectedRoute>}>
              <Route path="/home" element={<CitizenDashboard />} />
              <Route path="/dashboard" element={<CitizenDashboard />} />
              <Route path="/report" element={<ReportIssue />} />
              <Route path="/my-reports" element={<MyReports />} />
              <Route path="/issues/:id" element={<IssueDetail />} />
              <Route path="/map" element={<CityMap basePath="/issues" />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/alerts" element={<Alerts />} />
              <Route path="/environment" element={<Environment />} />
              <Route path="/schemes" element={<Schemes />} />
            </Route>

            {/* Authority */}
            <Route element={<ProtectedRoute role="AUTHORITY"><AppLayout /></ProtectedRoute>}>
              <Route path="/authority" element={<AuthorityDashboard />} />
              <Route path="/authority/issues" element={<AllIssues />} />
              <Route path="/authority/issues/:id" element={<AuthorityIssueDetail />} />
              <Route path="/authority/map" element={<CityMap basePath="/authority/issues" />} />
              <Route path="/authority/notifications" element={<Notifications />} />
              <Route path="/authority/alerts" element={<Alerts />} />
              <Route path="/authority/environment" element={<Environment />} />
              <Route path="/authority/schemes" element={<Schemes />} />
              <Route path="/authority/surveillance" element={<Surveillance />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
