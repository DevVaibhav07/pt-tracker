import Layout from "@/components/layout";
import { Link, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Plus, ArrowRight, Calendar, ShieldCheck, ArrowLeft, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function ProjectDetail() {
  const [, params] = useRoute("/project/:id");
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isNewOpen, setIsNewOpen] = useState(false);

  const projectId = params?.id;
  
  const { data: project } = useQuery({
    queryKey: ["projects", projectId],
    queryFn: () => api.getProject(projectId!),
    enabled: !!projectId,
  });

  const { data: audits = [] } = useQuery({
    queryKey: ["projects", projectId, "audits"],
    queryFn: () => api.getProjectAudits(projectId!),
    enabled: !!projectId,
  });

  const { data: allIssues = [] } = useQuery({
    queryKey: ["issues"],
    queryFn: api.getIssues,
  });

  const [newAudit, setNewAudit] = useState({ name: "", status: "Planning", startDate: format(new Date(), 'yyyy-MM-dd') });

  const createMutation = useMutation({
    mutationFn: api.createAudit,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects", projectId, "audits"] });
      queryClient.invalidateQueries({ queryKey: ["audits"] });
      toast({ title: "Audit Created" });
      setIsNewOpen(false);
      setNewAudit({ name: "", status: "Planning", startDate: format(new Date(), 'yyyy-MM-dd') });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create audit.", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: api.deleteAudit,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects", projectId, "audits"] });
      queryClient.invalidateQueries({ queryKey: ["audits"] });
      queryClient.invalidateQueries({ queryKey: ["issues"] });
      toast({ title: "Audit Deleted" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete audit.", variant: "destructive" });
    },
  });

  if (!project) return <Layout><div>Loading...</div></Layout>;

  const handleAdd = () => {
    if (!newAudit.name || !projectId) return;
    createMutation.mutate({
      projectId,
      name: newAudit.name,
      status: newAudit.status as any,
      startDate: newAudit.startDate
    });
  };

  const getAuditIssueCount = (auditId: string) => {
    return allIssues.filter(i => i.auditId === auditId).length;
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/">
            <Button variant="outline" size="icon" className="rounded-none border-black">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <p className="text-xs font-mono uppercase text-muted-foreground tracking-widest">Project</p>
            <h1 className="text-3xl font-black uppercase tracking-tighter">{project.name}</h1>
          </div>
        </div>

        <div className="flex items-center justify-between border-b border-border pb-6">
          <div>
            <h2 className="text-xl font-mono font-bold uppercase">Audits</h2>
            <p className="text-muted-foreground font-mono text-sm">Manage security assessments</p>
          </div>
          
          <Dialog open={isNewOpen} onOpenChange={setIsNewOpen}>
            <DialogTrigger asChild>
              <Button className="rounded-none">
                <Plus className="w-4 h-4 mr-2" /> New Audit
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-none border-2 border-black">
              <DialogHeader>
                <DialogTitle className="uppercase font-black">New Audit Cycle</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label className="uppercase text-xs">Audit Name</Label>
                  <Input 
                    placeholder="e.g. Q1 2025 External" 
                    className="rounded-none"
                    value={newAudit.name}
                    onChange={e => setNewAudit({...newAudit, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="uppercase text-xs">Status</Label>
                  <Select 
                    value={newAudit.status} 
                    onValueChange={v => setNewAudit({...newAudit, status: v})}
                  >
                    <SelectTrigger className="rounded-none">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Planning">Planning</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="Completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="uppercase text-xs">Start Date</Label>
                  <Input 
                    type="date"
                    className="rounded-none"
                    value={newAudit.startDate}
                    onChange={e => setNewAudit({...newAudit, startDate: e.target.value})}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleAdd} className="rounded-none w-full" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "CREATING..." : "CREATE AUDIT"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-4">
          {audits.length === 0 && (
            <div className="py-12 text-center border border-dashed border-border">
              <p className="text-muted-foreground font-mono">No audits defined.</p>
            </div>
          )}

          {audits.map((audit) => {
            const issueCount = getAuditIssueCount(audit.id);
            return (
              <Card key={audit.id} className="rounded-none border border-border hover:border-black transition-all group">
                <div className="flex flex-col md:flex-row md:items-center">
                  <div className="flex-1 p-6">
                    <div className="flex items-center gap-3 mb-2">
                      <ShieldCheck className="w-5 h-5" />
                      <h3 className="text-lg font-bold font-mono uppercase">{audit.name}</h3>
                      <span className={`text-[10px] px-2 py-0.5 border uppercase font-bold tracking-wider ${
                        audit.status === 'Completed' ? 'bg-black text-white border-black' : 
                        audit.status === 'In Progress' ? 'bg-white text-black border-black' : 
                        'bg-gray-100 text-gray-500 border-gray-200'
                      }`}>
                        {audit.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-6 text-sm text-muted-foreground font-mono">
                      <span className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" /> {audit.startDate}
                      </span>
                      <span>{issueCount} Issues Logged</span>
                    </div>
                  </div>
                  
                  <div className="p-6 md:border-l border-border md:w-48 flex flex-col gap-2 justify-center">
                    <Link href={`/audit/${audit.id}`}>
                      <Button className="w-full rounded-none" size="sm">
                        OPEN AUDIT <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full rounded-none border-border hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                      onClick={() => {
                        if(confirm('Delete this audit and all its issues?')) deleteMutation.mutate(audit.id);
                      }}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="w-3 h-3 mr-2" /> DELETE
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}
