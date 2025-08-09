import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import { ProtectedRoute } from "./lib/protected-route";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";
import Dashboard from "@/pages/dashboard";
import Portfolio from "@/pages/portfolio";
import Players from "@/pages/players";
import Contracts from "@/pages/contracts";
import Reports from "@/pages/reports";
import Messages from "@/pages/messages";
import PT4Upload from "@/pages/pt4-upload";

function Router() {
  return (
    <Switch>
      <ProtectedRoute path="/" component={Dashboard} />
      <ProtectedRoute path="/portfolio" component={Portfolio} />
      <ProtectedRoute path="/players" component={Players} />
      <ProtectedRoute path="/contracts" component={Contracts} />
      <ProtectedRoute path="/reports" component={Reports} />
      <ProtectedRoute path="/messages" component={Messages} />
      <ProtectedRoute path="/pt4-upload" component={PT4Upload} />
      <Route path="/auth" component={AuthPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
