import React from "react";
import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";

import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";

import Dashboard from "@/pages/dashboard";
import Accounts from "@/pages/accounts";
import Contacts from "@/pages/contacts";
import Leads from "@/pages/leads";
import Opportunities from "@/pages/opportunities";
import Interactions from "@/pages/interactions";
import Products from "@/pages/products";
import ProductsPricing from "@/pages/products-pricing";
import SalesReps from "@/pages/sales-reps";
import Lookup from "@/pages/lookup";
import CustomFields from "@/pages/custom-fields";
import Calculations from "@/pages/calculations";
import Config from "@/pages/config";
import ChangeLog from "@/pages/changelog";
import Login from "@/pages/login";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/accounts" component={Accounts} />
      <Route path="/contacts" component={Contacts} />
      <Route path="/leads" component={Leads} />
      <Route path="/opportunities" component={Opportunities} />
      <Route path="/interactions" component={Interactions} />
      <Route path="/products" component={Products} />
      <Route path="/products-pricing" component={ProductsPricing} />
      <Route path="/sales-reps" component={SalesReps} />
      <Route path="/lookup" component={Lookup} />
      <Route path="/custom-fields" component={CustomFields} />
      <Route path="/calculations" component={Calculations} />
      <Route path="/config" component={Config} />
      <Route path="/changelog" component={ChangeLog} />
      <Route path="/login" component={Login} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  } as React.CSSProperties;

  // TODO: replace with real auth
  const isAuthenticated = true;

  if (!isAuthenticated) {
    return (
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <TooltipProvider>
            <Login />
          </TooltipProvider>
        </ThemeProvider>
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <SidebarProvider style={style}>
            <div className="flex h-screen w-full">
              <AppSidebar />
              <div className="flex flex-col flex-1 overflow-hidden">
                <header className="flex items-center justify-between gap-4 border-b border-border p-4">
                  <SidebarTrigger data-testid="button-sidebar-toggle" />
                  <ThemeToggle />
                </header>
                <main className="flex-1 overflow-auto p-6">
                  <Router />
                </main>
              </div>
            </div>
          </SidebarProvider>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
