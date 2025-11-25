import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Projects from "@/pages/projects";
import ProjectDetail from "@/pages/project-detail";
import AuditDashboard from "@/pages/audit-dashboard";
import NewIssue from "@/pages/new-issue";
import IssueDetail from "@/pages/issue-detail";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Projects} />
      <Route path="/project/:id" component={ProjectDetail} />
      <Route path="/audit/:id" component={AuditDashboard} />
      <Route path="/audit/:auditId/new" component={NewIssue} />
      <Route path="/issue/:id" component={IssueDetail} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
