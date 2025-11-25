import Layout from "@/components/layout";
import { useRoute, useLocation } from "wouter";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Calendar, Clock, Save, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ScreenshotUpload } from "@/components/screenshot-upload";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api";

type Severity = "Critical" | "High" | "Medium" | "Low" | "Info";

const updateSchema = z.object({
  status: z.enum(['Solved', 'Business Risk Accepted', 'Not Resolved', 'In Progress', 'Reopened'] as [string, ...string[]]),
  severity: z.enum(['Critical', 'High', 'Medium', 'Low', 'Info'] as [string, ...string[]]),
  comments: z.string().optional(),
  proofs: z.array(z.string()).optional(),
});

export default function IssueDetail() {
  const [, params] = useRoute("/issue/:id");
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);

  const issueId = params?.id;
  
  const { data: issue } = useQuery({
    queryKey: ["issues", issueId],
    queryFn: () => api.getIssue(issueId!),
    enabled: !!issueId,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: any }) => api.updateIssue(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["issues", issueId] });
      queryClient.invalidateQueries({ queryKey: ["issues"] });
      queryClient.invalidateQueries({ queryKey: ["audits"] });
      toast({
        title: "Issue Updated",
        description: "Changes saved.",
      });
      setIsEditing(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update issue.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: api.deleteIssue,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["issues"] });
      queryClient.invalidateQueries({ queryKey: ["audits"] });
      setLocation("/");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete issue.",
        variant: "destructive",
      });
    },
  });

  const form = useForm<z.infer<typeof updateSchema>>({
    resolver: zodResolver(updateSchema),
    defaultValues: {
      status: issue?.status,
      severity: issue?.severity || 'Medium',
      comments: issue?.comments,
      proofs: issue?.proofs,
    },
  });

  useEffect(() => {
    if (issue) {
      form.reset({
        status: issue.status,
        severity: issue.severity || 'Medium',
        comments: issue.comments,
        proofs: issue.proofs,
      });
    }
  }, [issue, form]);

  if (!issue) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-[50vh] gap-4">
          <h2 className="text-xl font-semibold">Loading issue...</h2>
        </div>
      </Layout>
    );
  }

  const onSave = (values: z.infer<typeof updateSchema>) => {
    updateMutation.mutate({
      id: issue.id,
      updates: {
        status: values.status,
        severity: values.severity,
        comments: values.comments,
        proofs: values.proofs,
      },
    });
  };

  const onDelete = () => {
    if (confirm("Are you sure you want to delete this issue?")) {
      deleteMutation.mutate(issue.id);
    }
  };

  const getSeverityColor = (sev: Severity) => {
    switch(sev) {
      case 'Critical': return 'text-red-600 border-red-600 bg-red-50';
      case 'High': return 'text-orange-600 border-orange-600 bg-orange-50';
      case 'Medium': return 'text-yellow-600 border-yellow-600 bg-yellow-50';
      case 'Low': return 'text-blue-600 border-blue-600 bg-blue-50';
      default: return 'text-gray-600 border-gray-600 bg-gray-50';
    }
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start gap-4">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" className="rounded-none border-black" onClick={() => setLocation(`/audit/${issue.auditId}`)}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-3xl font-mono font-bold tracking-tight text-primary">{issue.displayId}</h2>
                <StatusBadge status={issue.status} />
                <span className={cn("text-[10px] font-bold uppercase px-2 py-0.5 border", getSeverityColor((issue.severity || 'Medium') as Severity))}>
                  {issue.severity || 'Medium'}
                </span>
              </div>
              <p className="text-lg text-foreground/80">{issue.category}</p>
            </div>
          </div>
          <div className="flex gap-2">
             {!isEditing && (
               <Button variant="outline" className="rounded-none border-black" onClick={() => setIsEditing(true)} data-testid="button-edit-issue">
                 Edit Issue
               </Button>
             )}
             <Button variant="destructive" size="icon" className="rounded-none" onClick={onDelete} disabled={deleteMutation.isPending} data-testid="button-delete-issue">
               <Trash2 className="w-4 h-4" />
             </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Details Card */}
            <Card className="rounded-none border border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <CardHeader>
                <CardTitle className="uppercase font-bold font-mono">Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="text-sm font-bold uppercase mb-2">Description</h4>
                  <div className="p-4 bg-muted/30 border border-border font-mono text-sm whitespace-pre-wrap leading-relaxed">
                    {issue.description}
                  </div>
                </div>

                {isEditing ? (
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSave)} className="space-y-6 border-t border-border pt-6">
                      <div className="grid grid-cols-2 gap-4">
                         <FormField
                          control={form.control}
                          name="status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="uppercase font-bold text-xs">Update Status</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="rounded-none border-black" data-testid="select-edit-status">
                                    <SelectValue placeholder="Select status" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="rounded-none border-black">
                                  <SelectItem value="Not Resolved">Not Resolved</SelectItem>
                                  <SelectItem value="In Progress">In Progress</SelectItem>
                                  <SelectItem value="Solved">Solved</SelectItem>
                                  <SelectItem value="Business Risk Accepted">Business Risk Accepted</SelectItem>
                                  <SelectItem value="Reopened">Reopened</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                         <FormField
                          control={form.control}
                          name="severity"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="uppercase font-bold text-xs">Update Severity</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="rounded-none border-black" data-testid="select-edit-severity">
                                    <SelectValue placeholder="Select Severity" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="rounded-none border-black">
                                  <SelectItem value="Critical">Critical</SelectItem>
                                  <SelectItem value="High">High</SelectItem>
                                  <SelectItem value="Medium">Medium</SelectItem>
                                  <SelectItem value="Low">Low</SelectItem>
                                  <SelectItem value="Info">Info</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="comments"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="uppercase font-bold text-xs">Comments / Notes</FormLabel>
                            <FormControl>
                              <Textarea 
                                className="min-h-[100px] rounded-none border-black" 
                                {...field}
                                data-testid="textarea-edit-comments"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="proofs"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="uppercase font-bold text-xs">Proofs</FormLabel>
                            <FormControl>
                              <ScreenshotUpload 
                                value={field.value || []} 
                                onChange={field.onChange} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" className="rounded-none border-black" onClick={() => setIsEditing(false)} data-testid="button-cancel-edit">Cancel</Button>
                        <Button type="submit" className="rounded-none bg-black text-white hover:bg-black/80" disabled={updateMutation.isPending} data-testid="button-save-edit">
                          <Save className="w-4 h-4 mr-2" />
                          {updateMutation.isPending ? "Saving..." : "Save Changes"}
                        </Button>
                      </div>
                    </form>
                  </Form>
                ) : (
                  <>
                    {issue.comments && (
                      <div>
                        <h4 className="text-sm font-bold uppercase mb-2">Comments</h4>
                        <div className="p-4 bg-gray-100 border border-gray-200 text-sm whitespace-pre-wrap font-mono">
                          {issue.comments}
                        </div>
                      </div>
                    )}

                    {issue.proofs && issue.proofs.length > 0 && (
                      <div>
                        <h4 className="text-sm font-bold uppercase mb-3">Proof of Concept</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {issue.proofs.map((proof, i) => (
                            <div key={i} className="overflow-hidden border border-black">
                              <img src={proof} alt={`Proof ${i+1}`} className="w-full h-auto" />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar: Metadata & History */}
          <div className="space-y-6">
            <Card className="rounded-none border border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <CardHeader>
                <CardTitle className="text-xs font-bold uppercase tracking-wider">Metadata</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm font-mono">
                  <span className="text-muted-foreground flex items-center gap-2 uppercase">
                    <Calendar className="w-4 h-4" /> Created
                  </span>
                  <span>{format(new Date(issue.createdAt), 'MMM dd, yyyy')}</span>
                </div>
                <div className="flex items-center justify-between text-sm font-mono">
                  <span className="text-muted-foreground flex items-center gap-2 uppercase">
                    <Clock className="w-4 h-4" /> Updated
                  </span>
                  <span>{format(new Date(issue.updatedAt), 'MMM dd, HH:mm')}</span>
                </div>
                <Separator className="bg-black/10" />
                <div className="pt-2">
                  <h4 className="text-xs font-bold uppercase mb-3">Status History</h4>
                  <div className="space-y-6 relative pl-4 border-l border-black/20 ml-1">
                    {issue.history.slice().reverse().map((event, i) => (
                      <div key={i} className="relative">
                        <div className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-black border border-white" />
                        <p className="text-[10px] text-muted-foreground mb-0.5 font-mono uppercase">
                          {format(new Date(event.changedAt), 'MMM dd, HH:mm')}
                        </p>
                        <div className="text-sm font-mono">
                          {event.oldStatus ? (
                            <>
                              <span className="line-through opacity-50 text-xs">{event.oldStatus}</span>
                              <div className="font-bold mt-0.5">{event.newStatus}</div>
                            </>
                          ) : <span className="text-muted-foreground text-xs uppercase">Created as {event.newStatus}</span>}
                        </div>
                        
                        {event.note && (
                          <div className="mt-2 p-2 bg-gray-100 text-xs italic border border-gray-200">
                            "{event.note}"
                          </div>
                        )}
                        
                        {event.remediationProof && (
                          <div className="mt-2">
                            <p className="text-[10px] uppercase font-bold mb-1">Remediation Proof:</p>
                            <img src={event.remediationProof} alt="Remediation" className="w-full border border-black/20" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
