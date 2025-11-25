import Layout from "@/components/layout";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Plus, Folder, ArrowRight, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ComplianceDashboard } from "@/components/compliance-dashboard";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function Projects() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isNewOpen, setIsNewOpen] = useState(false);
  const [newProject, setNewProject] = useState({ name: "", client: "", description: "" });

  const { data: projects = [] } = useQuery({
    queryKey: ["projects"],
    queryFn: api.getProjects,
  });

  const { data: audits = [] } = useQuery({
    queryKey: ["audits"],
    queryFn: api.getAudits,
  });

  const createMutation = useMutation({
    mutationFn: api.createProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast({ title: "Project Created", description: "Project added successfully." });
      setIsNewOpen(false);
      setNewProject({ name: "", client: "", description: "" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create project.", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: api.deleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["audits"] });
      toast({ title: "Project Deleted" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete project.", variant: "destructive" });
    },
  });

  const handleAdd = () => {
    if (!newProject.name) return;
    createMutation.mutate({
      name: newProject.name,
      client: newProject.client,
      description: newProject.description,
    });
  };

  const handleDelete = (id: string) => {
    if (confirm("Delete project and all its audits?")) {
      deleteMutation.mutate(id);
    }
  };

  const getProjectAudits = (projectId: string) => {
    return audits.filter(a => a.projectId === projectId);
  };

  return (
    <Layout>
      <div className="space-y-8">
        <ComplianceDashboard />

        <div className="flex items-center justify-between border-b border-border pb-6">
          <div>
            <h1 className="text-4xl font-black uppercase tracking-tighter">Projects</h1>
            <p className="text-muted-foreground font-mono mt-2">Select a client to view audits</p>
          </div>
          
          <Dialog open={isNewOpen} onOpenChange={setIsNewOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="rounded-none">
                <Plus className="w-4 h-4 mr-2" /> New Project
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-none border-2 border-black">
              <DialogHeader>
                <DialogTitle className="uppercase font-black text-xl">Create Project</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label className="uppercase text-xs">Project Name</Label>
                  <Input 
                    placeholder="e.g. ACME Corp" 
                    className="rounded-none"
                    value={newProject.name}
                    onChange={e => setNewProject({...newProject, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="uppercase text-xs">Client Name</Label>
                  <Input 
                    placeholder="e.g. ACME International Ltd." 
                    className="rounded-none"
                    value={newProject.client}
                    onChange={e => setNewProject({...newProject, client: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="uppercase text-xs">Description</Label>
                  <Textarea 
                    placeholder="Brief description..." 
                    className="rounded-none"
                    value={newProject.description}
                    onChange={e => setNewProject({...newProject, description: e.target.value})}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleAdd} className="rounded-none w-full" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "CREATING..." : "CREATE PROJECT"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.length === 0 && (
            <div className="col-span-full text-center py-20 border border-dashed border-border">
              <p className="text-muted-foreground font-mono">No projects found. Initialize a new engagement.</p>
            </div>
          )}
          
          {projects.map((project) => {
            const projectAudits = getProjectAudits(project.id);
            return (
              <Card key={project.id} className="rounded-none border border-border hover:border-black transition-colors group relative">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <Folder className="w-8 h-8 mb-4 text-black" />
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 hover:text-red-600"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleDelete(project.id);
                      }}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <CardTitle className="font-mono uppercase text-xl truncate">{project.name}</CardTitle>
                  <CardDescription className="font-mono text-xs uppercase tracking-widest">
                    {project.client}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-2 min-h-[2.5em]">
                    {project.description || "No description provided."}
                  </p>
                  <div className="mt-6 pt-4 border-t border-border flex justify-between items-center">
                    <span className="text-xs font-bold font-mono">
                      {projectAudits.length} AUDIT{projectAudits.length !== 1 ? 'S' : ''}
                    </span>
                    <span className="text-xs text-muted-foreground font-mono">
                      {format(new Date(project.createdAt), 'MMM yyyy')}
                    </span>
                  </div>
                </CardContent>
                <CardFooter className="p-0">
                  <Link href={`/project/${project.id}`}>
                    <Button className="w-full rounded-t-none rounded-b-[1px] opacity-0 group-hover:opacity-100 transition-all duration-200" variant="default">
                      OPEN PROJECT <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}
