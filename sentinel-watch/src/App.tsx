import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { TopBar } from "@/components/TopBar";
import { useTheme } from "@/hooks/useTheme";
import { useState, useEffect } from "react";
import { api } from "@/services/api";
import { Menu } from "lucide-react";

import Dashboard from "./pages/Dashboard";
import UploadAnalysis from "./pages/UploadAnalysis";
import DemoMode from "./pages/DemoMode";
import LiveMonitoring from "./pages/LiveMonitoring";
import History from "./pages/History";
import Alerts from "./pages/Alerts";
import Reports from "./pages/Reports";
import SettingsPage from "./pages/SettingsPage";
import ModelInfo from "./pages/ModelInfo";
import Integrations from "./pages/Integrations";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function AppLayout() {
  const { theme, toggle } = useTheme();
  const [connected, setConnected] = useState(true);

  useEffect(() => {
    api.checkHealth().then(setConnected).catch(() => setConnected(false));
    const interval = setInterval(() => {
      api.checkHealth().then(setConnected).catch(() => setConnected(false));
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex items-center border-b border-border/50 bg-card/50 backdrop-blur-xl sticky top-0 z-30">
            <SidebarTrigger className="ml-2 h-9 w-9" />
            <div className="flex-1">
              <TopBar connected={connected} theme={theme} onToggleTheme={toggle} />
            </div>
          </div>
          <main className="flex-1 p-4 lg:p-6 overflow-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/upload" element={<UploadAnalysis />} />
              <Route path="/demo" element={<DemoMode />} />
              <Route path="/live" element={<LiveMonitoring />} />
              <Route path="/history" element={<History />} />
              <Route path="/alerts" element={<Alerts />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/model" element={<ModelInfo />} />
              <Route path="/integrations" element={<Integrations />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
