import Layout from "@/components/layout";
import { useIssueStore, Status } from "@/lib/store";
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
import { generateReport } from "@/lib/pdf-generator";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";

const updateSchema = z.object({
  status: z.enum(['Solved', 'Business Risk Accepted', 'Not Resolved', 'In Progress', 'Reopened'] as [string, ...string[]]),
  comments: z.string().optional(),
  proofs: z.array(z.string()).optional(),
});

export default function IssueDetail() {
  const [, params] = useRoute("/issue/:id");
  const [, setLocation] = useLocation();
  const { getIssue, updateIssue, deleteIssue } = useIssueStore();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);

  const issueId = params?.id;
  const issue = issueId ? getIssue(issueId) : undefined;

  const form = useForm<z.infer<typeof updateSchema>>({
    resolver: zodResolver(updateSchema),
    defaultValues: {
      status: issue?.status,
      comments: issue?.comments,
      proofs: issue?.proofs,
    },
  });

  // Reset form when issue loads
  useEffect(() => {
    if (issue) {
      form.reset({
        status: issue.status,
        comments: issue.comments,
        proofs: issue.proofs,
      });
    }
  }, [issue, form]);

  if (!issue) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-[50vh] gap-4">
          <h2 className="text-xl font-semibold">Issue not found</h2>
          <Button onClick={() => setLocation("/")}>Return to Dashboard</Button>
        </div>
      </Layout>
    );
  }

  const onSave = (values: z.infer<typeof updateSchema>) => {
    updateIssue(issue.id, {
      status: values.status as Status,
      comments: values.comments,
      proofs: values.proofs,
    });

    toast({
      title: "Issue Updated",
      description: "Changes saved and report regenerated.",
    });
    
    setTimeout(() => {
      const currentIssues = useIssueStore.getState().issues;
      generateReport(currentIssues);
      setIsEditing(false);
    }, 500);
  };

  const onDelete = () => {
    if (confirm("Are you sure you want to delete this issue?")) {
      deleteIssue(issue.id);
      setLocation("/");
    }
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start gap-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-3xl font-mono font-bold tracking-tight text-primary">{issue.displayId}</h2>
                <StatusBadge status={issue.status} className="text-sm" />
              </div>
              <p className="text-lg text-foreground/80">{issue.category}</p>
            </div>
          </div>
          <div className="flex gap-2">
             {!isEditing && (
               <Button variant="outline" onClick={() => setIsEditing(true)}>
                 Edit Issue
               </Button>
             )}
             <Button variant="destructive" size="icon" onClick={onDelete}>
               <Trash2 className="w-4 h-4" />
             </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Details Card */}
            <Card>
              <CardHeader>
                <CardTitle>Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-2">Description</h4>
                  <div className="p-4 bg-muted/30 rounded-md font-mono text-sm whitespace-pre-wrap leading-relaxed">
                    {issue.description}
                  </div>
                </div>

                {isEditing ? (
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSave)} className="space-y-6 border-t border-border pt-6">
                      <FormField
                        control={form.control}
                        name="status"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Update Status</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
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
                        name="comments"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Comments / Notes</FormLabel>
                            <FormControl>
                              <Textarea 
                                className="min-h-[100px]" 
                                {...field} 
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
                            <FormLabel>Proofs</FormLabel>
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
                        <Button type="button" variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
                        <Button type="submit">
                          <Save className="w-4 h-4 mr-2" />
                          Save Changes
                        </Button>
                      </div>
                    </form>
                  </Form>
                ) : (
                  <>
                    {issue.comments && (
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-2">Comments</h4>
                        <div className="p-4 bg-yellow-500/5 border border-yellow-500/20 rounded-md text-sm whitespace-pre-wrap">
                          {issue.comments}
                        </div>
                      </div>
                    )}

                    {issue.proofs && issue.proofs.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-3">Proof of Concept</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {issue.proofs.map((proof, i) => (
                            <div key={i} className="rounded-lg overflow-hidden border border-border">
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
            <Card>
              <CardHeader>
                <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground">Metadata</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Calendar className="w-4 h-4" /> Created
                  </span>
                  <span className="font-mono">{format(new Date(issue.createdAt), 'MMM dd, yyyy')}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Clock className="w-4 h-4" /> Updated
                  </span>
                  <span className="font-mono">{format(new Date(issue.updatedAt), 'MMM dd, HH:mm')}</span>
                </div>
                <Separator />
                <div className="pt-2">
                  <h4 className="text-sm font-medium mb-3">Status History</h4>
                  <div className="space-y-4 relative pl-4 border-l border-border">
                    {issue.history.slice().reverse().map((event, i) => (
                      <div key={i} className="relative">
                        <div className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-primary border border-background" />
                        <p className="text-xs text-muted-foreground mb-0.5">
                          {format(new Date(event.changedAt), 'MMM dd, HH:mm')}
                        </p>
                        <div className="text-sm">
                          {event.oldStatus ? (
                            <>
                              <span className="line-through opacity-50">{event.oldStatus}</span>
                              <span className="mx-1">→</span>
                            </>
                          ) : <span className="text-muted-foreground">Created as </span>}
                          <span className="font-medium text-primary">{event.newStatus}</span>
                        </div>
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
