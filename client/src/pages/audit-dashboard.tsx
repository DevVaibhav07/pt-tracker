import Layout from "@/components/layout";
import { StatusBadge } from "@/components/status-badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Link, useRoute } from "wouter";
import { useState, useMemo, useRef } from "react";
import { Search, Filter, Download, Plus, ChevronRight, ArrowLeft, FileText, Upload, X } from "lucide-react";
import { format } from "date-fns";
import { generateReport } from "@/lib/pdf-generator";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api";
import type { Issue, StatusHistory } from "@shared/schema";

type Status = "Not Resolved" | "In Progress" | "Solved" | "Business Risk Accepted" | "Reopened";

export default function AuditDashboard() {
  const [, params] = useRoute("/audit/:id");
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [selectedIssues, setSelectedIssues] = useState<string[]>([]);
  
  // Status Update Modal State
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [pendingStatusUpdate, setPendingStatusUpdate] = useState<{issueId: string, newStatus: Status} | null>(null);
  const [statusNote, setStatusNote] = useState("");
  const [remediationProof, setRemediationProof] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { toast } = useToast();

  const auditId = params?.id;
  
  const { data: audit } = useQuery({
    queryKey: ["audits", auditId],
    queryFn: () => api.getAudit(auditId!),
    enabled: !!auditId,
  });

  const { data: project } = useQuery({
    queryKey: ["projects", audit?.projectId],
    queryFn: () => api.getProject(audit!.projectId),
    enabled: !!audit?.projectId,
  });
  
  const { data: issues = [] } = useQuery({
    queryKey: ["audits", auditId, "issues"],
    queryFn: () => api.getAuditIssues(auditId!),
    enabled: !!auditId,
  });

  const updateIssueMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Omit<Issue, 'id' | 'createdAt'>> }) =>
      api.updateIssue(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["audits", auditId, "issues"] });
      queryClient.invalidateQueries({ queryKey: ["issues"] });
    },
  });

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

  if (!audit) return <Layout><div>Loading audit...</div></Layout>;

  const toggleSelection = (issueId: string) => {
    setSelectedIssues(prev => 
      prev.includes(issueId) 
        ? prev.filter(id => id !== issueId) 
        : [...prev, issueId]
    );
  };

  const toggleAll = () => {
    if (selectedIssues.length === filteredIssues.length) {
      setSelectedIssues([]);
    } else {
      setSelectedIssues(filteredIssues.map(i => i.id));
    }
  };

  const handleGenerateSelectedReport = () => {
    const selectedIssuesData = issues.filter(i => selectedIssues.includes(i.id));
    if (selectedIssuesData.length === 0) {
      toast({
        title: "No Selection",
        description: "Please select at least one finding to generate a report.",
        variant: "destructive"
      });
      return;
    }
    generateReport(selectedIssuesData);
    toast({
      title: "Report Generated",
      description: `PDF report generated for ${selectedIssuesData.length} selected findings.`,
    });
  };

  const initiateStatusChange = (issueId: string, newStatus: Status) => {
    const issue = issues.find(i => i.id === issueId);
    if (!issue) return;
    
    if (issue.status === newStatus) return;

    setPendingStatusUpdate({ issueId, newStatus });
    setIsStatusModalOpen(true);
    setStatusNote("");
    setRemediationProof(null);
  };

  const handleStatusConfirm = () => {
    if (!pendingStatusUpdate) return;

    const issue = issues.find(i => i.id === pendingStatusUpdate.issueId);
    if (!issue) return;

    const historyEntry: StatusHistory = {
      oldStatus: issue.status,
      newStatus: pendingStatusUpdate.newStatus,
      changedAt: new Date().toISOString(),
      note: statusNote || undefined,
      remediationProof: remediationProof || undefined,
    };

    const newHistory = [...issue.history, historyEntry];

    updateIssueMutation.mutate({
      id: pendingStatusUpdate.issueId,
      updates: {
        status: pendingStatusUpdate.newStatus,
        history: newHistory,
      },
    });

    toast({
      title: "Status Updated",
      description: `Issue status changed to ${pendingStatusUpdate.newStatus}.`,
    });

    setIsStatusModalOpen(false);
    setPendingStatusUpdate(null);
  };

  const handleProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setRemediationProof(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-sm font-mono text-muted-foreground uppercase">
            <Link href={`/project/${project?.id}`} className="hover:underline">{project?.name}</Link>
            <span>/</span>
            <span>{audit.name}</span>
          </div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-black uppercase tracking-tighter">Findings</h2>
              <p className="text-muted-foreground mt-1 font-mono">Audit Identifier: {audit.id.split('-')[0]}</p>
            </div>
            <div className="flex items-center gap-3">
              <Button 
                variant="outline" 
                onClick={handleGenerateSelectedReport} 
                className="rounded-none border-black"
                disabled={selectedIssues.length === 0}
                data-testid="button-generate-report"
              >
                <Download className="w-4 h-4 mr-2" />
                Generate Report ({selectedIssues.length})
              </Button>
              <Link href={`/audit/${auditId}/new`}>
                <Button className="bg-black text-white hover:bg-black/80 rounded-none" data-testid="button-add-issue">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Issue
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-0 border border-border">
          {[
            { label: "Total Issues", value: stats.total, color: "text-foreground" },
            { label: "Unresolved", value: stats.unresolved, color: "text-foreground" }, 
            { label: "Risk Accepted", value: stats.riskAccepted, color: "text-foreground" },
            { label: "Solved", value: stats.solved, color: "text-foreground" },
          ].map((stat, i) => (
            <div key={i} className="p-6 border-r border-b md:border-b-0 border-border last:border-r-0 bg-card hover:bg-black hover:text-white transition-colors group">
              <p className="text-xs font-mono uppercase tracking-widest opacity-70 group-hover:opacity-100">{stat.label}</p>
              <p className={`text-3xl font-mono font-bold mt-2`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 items-center p-4 border border-border bg-muted/20">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="SEARCH FINDINGS..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-background rounded-none border-border uppercase font-mono text-sm"
              data-testid="input-search"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px] bg-background rounded-none border-border font-mono uppercase text-xs" data-testid="select-status-filter">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent className="rounded-none">
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="Not Resolved">Not Resolved</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Solved">Solved</SelectItem>
                <SelectItem value="Business Risk Accepted">Risk Accepted</SelectItem>
                <SelectItem value="Reopened">Reopened</SelectItem>
              </SelectContent>
            </Select>

            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[180px] bg-background rounded-none border-border font-mono uppercase text-xs" data-testid="select-category-filter">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent className="rounded-none">
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Issue Table */}
        <div className="border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-black uppercase bg-muted font-mono border-b border-border">
                <tr>
                  <th className="px-4 py-3 w-[40px]">
                    <Checkbox 
                      checked={filteredIssues.length > 0 && selectedIssues.length === filteredIssues.length}
                      onCheckedChange={toggleAll}
                      className="rounded-none border-black data-[state=checked]:bg-black data-[state=checked]:text-white"
                      data-testid="checkbox-select-all"
                    />
                  </th>
                  <th className="px-6 py-3 font-bold">ID</th>
                  <th className="px-6 py-3 font-bold">Category</th>
                  <th className="px-6 py-3 font-bold w-1/3">Description</th>
                  <th className="px-6 py-3 font-bold">Status</th>
                  <th className="px-6 py-3 font-bold">Date</th>
                  <th className="px-6 py-3 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredIssues.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground font-mono">
                      NO ISSUES RECORDED.
                    </td>
                  </tr>
                ) : (
                  filteredIssues.map((issue) => (
                    <tr key={issue.id} className="hover:bg-black/5 transition-colors group" data-testid={`row-issue-${issue.id}`}>
                      <td className="px-4 py-4">
                        <Checkbox 
                          checked={selectedIssues.includes(issue.id)}
                          onCheckedChange={() => toggleSelection(issue.id)}
                          className="rounded-none border-black data-[state=checked]:bg-black data-[state=checked]:text-white"
                          data-testid={`checkbox-issue-${issue.id}`}
                        />
                      </td>
                      <td className="px-6 py-4 font-mono font-bold" data-testid={`text-id-${issue.id}`}>{issue.displayId}</td>
                      <td className="px-6 py-4 font-medium uppercase text-xs" data-testid={`text-category-${issue.id}`}>{issue.category}</td>
                      <td className="px-6 py-4 text-muted-foreground truncate max-w-xs font-mono text-xs" data-testid={`text-description-${issue.id}`}>{issue.description}</td>
                      <td className="px-6 py-4">
                         <Select 
                           value={issue.status} 
                           onValueChange={(v) => initiateStatusChange(issue.id, v as Status)}
                         >
                           <SelectTrigger className="h-8 w-[160px] text-xs font-bold uppercase border-black/20 bg-transparent rounded-none focus:ring-0 focus:ring-offset-0" data-testid={`select-status-${issue.id}`}>
                             <SelectValue />
                           </SelectTrigger>
                           <SelectContent className="rounded-none border-black">
                             <SelectItem value="Not Resolved">Not Resolved</SelectItem>
                             <SelectItem value="In Progress">In Progress</SelectItem>
                             <SelectItem value="Solved">Solved</SelectItem>
                             <SelectItem value="Business Risk Accepted">Risk Accepted</SelectItem>
                             <SelectItem value="Reopened">Reopened</SelectItem>
                           </SelectContent>
                         </Select>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground font-mono text-xs" data-testid={`text-date-${issue.id}`}>
                        {format(new Date(issue.createdAt), 'yyyy-MM-dd')}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link href={`/issue/${issue.id}`}>
                          <Button variant="outline" size="sm" className="rounded-none border-black opacity-0 group-hover:opacity-100 transition-opacity" data-testid={`button-details-${issue.id}`}>
                            DETAILS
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

      {/* Status Change Modal */}
      <Dialog open={isStatusModalOpen} onOpenChange={setIsStatusModalOpen}>
        <DialogContent className="rounded-none border-2 border-black max-w-md">
          <DialogHeader>
            <DialogTitle className="uppercase font-black">Update Status</DialogTitle>
            <DialogDescription className="font-mono text-xs uppercase">
              Changing status to <span className="font-bold text-black">{pendingStatusUpdate?.newStatus}</span>
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="uppercase text-xs font-bold">Remediation Proof (Optional)</Label>
              <div 
                className="border-2 border-dashed border-black/20 hover:border-black p-4 text-center cursor-pointer transition-colors bg-muted/10"
                onClick={() => fileInputRef.current?.click()}
              >
                {remediationProof ? (
                  <div className="relative">
                    <img src={remediationProof} alt="Proof" className="max-h-32 mx-auto object-contain" />
                    <Button 
                      size="icon" 
                      variant="destructive" 
                      className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                      onClick={(e) => {
                        e.stopPropagation();
                        setRemediationProof(null);
                      }}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <Upload className="w-6 h-6" />
                    <span className="text-xs font-mono uppercase">Upload Screenshot</span>
                  </div>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*"
                  onChange={handleProofUpload}
                  data-testid="input-remediation-proof"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="uppercase text-xs font-bold">Status Note (Optional)</Label>
              <Textarea 
                placeholder="Add context about this status change..." 
                className="rounded-none border-black min-h-[80px]"
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                data-testid="textarea-status-note"
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsStatusModalOpen(false)} className="rounded-none border-black flex-1" data-testid="button-cancel-status">
              CANCEL
            </Button>
            <Button onClick={handleStatusConfirm} className="rounded-none bg-black text-white hover:bg-black/80 flex-1" data-testid="button-confirm-status">
              CONFIRM UPDATE
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
