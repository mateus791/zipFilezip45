import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { AuthGuard } from "@/lib/auth-guard";
import { Layout } from "@/components/layout";

import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import PixCharge from "@/pages/pix/charge";
import PixTransfer from "@/pages/pix/transfer";
import PixKeys from "@/pages/pix/keys";
import Extrato from "@/pages/extrato";
import Perfil from "@/pages/perfil";
import Kyc from "@/pages/kyc";

import AdminLogin from "@/pages/admin/login";
import AdminDashboard from "@/pages/admin/index";
import AdminUsers from "@/pages/admin/users";
import AdminKyc from "@/pages/admin/kyc";
import AdminPixIntegrations from "@/pages/admin/pix-integrations";

const queryClient = new QueryClient();

function ProtectedRoutes() {
  return (
    <AuthGuard>
      <Layout>
        <Switch>
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/pix/charge" component={PixCharge} />
          <Route path="/pix/transfer" component={PixTransfer} />
          <Route path="/pix/keys" component={PixKeys} />
          <Route path="/extrato" component={Extrato} />
          <Route path="/perfil" component={Perfil} />
          <Route path="/kyc" component={Kyc} />
          <Route component={NotFound} />
        </Switch>
      </Layout>
    </AuthGuard>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/entrar" component={Login} />
      <Route path="/cadastro" component={Register} />
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin/users" component={AdminUsers} />
      <Route path="/admin/kyc" component={AdminKyc} />
      <Route path="/admin/pix-integrations" component={AdminPixIntegrations} />
      <Route path="/admin" component={AdminDashboard} />
      <Route component={ProtectedRoutes} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
