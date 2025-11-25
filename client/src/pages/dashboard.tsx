import Layout from "@/components/layout";
import { useIssueStore, Status } from "@/lib/store";
import { StatusBadge } from "@/components/status-badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import { useState, useMemo } from "react";
import { Search, Filter, Download, Plus, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { generateReport } from "@/lib/pdf-generator";

export default function Dashboard() {
  const { issues } = useIssueStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const filteredIssues = useMemo(() => {
    return issues.filter(issue => {
      const matchesSearch = 
        issue.displayId.toLowerCase().includes(search.toLowerCase()) ||
        issue.description.toLowerCase().includes(search.toLowerCase()) ||
        issue.category.toLowerCase().includes(search.toLowerCase());
      
      const matchesStatus = statusFilter === "all" || issue.status === statusFilter;
      const matchesCategory = categoryFilter === "all" || issue.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [issues, search, statusFilter, categoryFilter]);

  const stats = useMemo(() => {
    return {
      total: issues.length,
      unresolved: issues.filter(i => i.status === 'Not Resolved').length,
      riskAccepted: issues.filter(i => i.status === 'Business Risk Accepted').length,
      solved: issues.filter(i => i.status === 'Solved').length,
    };
  }, [issues]);

  const categories = useMemo(() => Array.from(new Set(issues.map(i => i.category))), [issues]);

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
            <p className="text-muted-foreground mt-1">Overview of vulnerability assessment and findings.</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => generateReport(issues)}>
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>
            <Link href="/new">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Plus className="w-4 h-4 mr-2" />
                New Issue
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: "Total Issues", value: stats.total, color: "text-foreground" },
            { label: "Critical / Unresolved", value: stats.unresolved, color: "text-red-500" },
            { label: "Risk Accepted", value: stats.riskAccepted, color: "text-blue-500" },
            { label: "Solved", value: stats.solved, color: "text-emerald-500" },
          ].map((stat, i) => (
            <Card key={i} className="bg-card/50 backdrop-blur-sm border-border/50 hover:border-border transition-colors">
              <CardContent className="p-6">
                <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                <p className={`text-3xl font-mono font-bold mt-2 ${stat.color}`}>{stat.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 items-center bg-card/30 p-4 rounded-lg border border-border/50">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search issues..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-background/50"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px] bg-background/50">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="Not Resolved">Not Resolved</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Solved">Solved</SelectItem>
                <SelectItem value="Business Risk Accepted">Risk Accepted</SelectItem>
                <SelectItem value="Reopened">Reopened</SelectItem>
              </SelectContent>
            </Select>

            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[180px] bg-background/50">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Issue Table */}
        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 font-mono border-b border-border">
                <tr>
                  <th className="px-6 py-3 font-medium">ID</th>
                  <th className="px-6 py-3 font-medium">Category</th>
                  <th className="px-6 py-3 font-medium w-1/3">Description</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {filteredIssues.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                      No issues found. Create one to get started.
                    </td>
                  </tr>
                ) : (
                  filteredIssues.map((issue) => (
                    <tr key={issue.id} className="hover:bg-muted/30 transition-colors group">
                      <td className="px-6 py-4 font-mono font-medium text-primary">{issue.displayId}</td>
                      <td className="px-6 py-4 font-medium">{issue.category}</td>
                      <td className="px-6 py-4 text-muted-foreground truncate max-w-xs">{issue.description}</td>
                      <td className="px-6 py-4">
                        <StatusBadge status={issue.status} />
                      </td>
                      <td className="px-6 py-4 text-muted-foreground font-mono text-xs">
                        {format(new Date(issue.createdAt), 'yyyy-MM-dd')}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link href={`/issue/${issue.id}`}>
                          <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                            View <ChevronRight className="w-4 h-4 ml-1" />
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
