import Layout from "@/components/layout";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation, useRoute } from "wouter";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ScreenshotUpload } from "@/components/screenshot-upload";
import { ArrowLeft, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api";

const formSchema = z.object({
  displayId: z.string().min(1, "ID is required"),
  category: z.string().min(1, "Category is required"),
  severity: z.enum(['Critical', 'High', 'Medium', 'Low', 'Info'] as [string, ...string[]]),
  description: z.string().min(10, "Description needs to be at least 10 characters"),
  status: z.enum(['Solved', 'Business Risk Accepted', 'Not Resolved', 'In Progress', 'Reopened'] as [string, ...string[]]),
  comments: z.string().optional(),
  proofs: z.array(z.string()).optional(),
});

export default function NewIssue() {
  const [, params] = useRoute("/audit/:auditId/new");
  const auditId = params?.auditId;
  const queryClient = useQueryClient();
  
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: audit } = useQuery({
    queryKey: ["audits", auditId],
    queryFn: () => api.getAudit(auditId!),
    enabled: !!auditId,
  });

  const createMutation = useMutation({
    mutationFn: api.createIssue,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["audits", auditId, "issues"] });
      queryClient.invalidateQueries({ queryKey: ["issues"] });
      toast({
        title: "Issue Recorded",
        description: "Issue saved to audit log.",
      });
      setTimeout(() => {
        setLocation(`/audit/${auditId}`);
      }, 500);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create issue.",
        variant: "destructive",
      });
    },
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      displayId: "",
      category: "",
      severity: "Medium",
      description: "",
      status: "Not Resolved",
      comments: "",
      proofs: [],
    },
  });

  if (!audit) return <Layout><div>Loading audit...</div></Layout>;

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (!auditId) return;
    
    createMutation.mutate({
      auditId,
      displayId: values.displayId,
      category: values.category,
      severity: values.severity,
      description: values.description,
      status: values.status,
      comments: values.comments || "",
      proofs: values.proofs || [],
      history: [{
        oldStatus: null,
        newStatus: values.status,
        changedAt: new Date().toISOString(),
      }],
    });
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" className="rounded-none border-black" onClick={() => setLocation(`/audit/${auditId}`)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h2 className="text-2xl font-black uppercase tracking-tighter">New Finding</h2>
            <p className="text-muted-foreground font-mono text-xs">AUDIT: {audit.name}</p>
          </div>
        </div>

        <div className="bg-white border border-black p-8 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="displayId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="uppercase font-bold text-xs">Issue ID</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. VULN-001" className="font-mono rounded-none border-black" {...field} data-testid="input-issue-id" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="severity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="uppercase font-bold text-xs">Severity</FormLabel>
                      <FormControl>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <SelectTrigger className="rounded-none border-black" data-testid="select-severity">
                            <SelectValue placeholder="SELECT SEVERITY" />
                          </SelectTrigger>
                          <SelectContent className="rounded-none border-black">
                            <SelectItem value="Critical">Critical</SelectItem>
                            <SelectItem value="High">High</SelectItem>
                            <SelectItem value="Medium">Medium</SelectItem>
                            <SelectItem value="Low">Low</SelectItem>
                            <SelectItem value="Info">Info</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="uppercase font-bold text-xs">Category</FormLabel>
                      <FormControl>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <SelectTrigger className="rounded-none border-black" data-testid="select-category">
                            <SelectValue placeholder="SELECT CATEGORY" />
                          </SelectTrigger>
                          <SelectContent className="rounded-none border-black">
                            <SelectItem value="XSS">Cross-Site Scripting</SelectItem>
                            <SelectItem value="SQLi">SQL Injection</SelectItem>
                            <SelectItem value="Auth">Authentication Bypass</SelectItem>
                            <SelectItem value="Config">Misconfiguration</SelectItem>
                            <SelectItem value="Logic">Business Logic Error</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="uppercase font-bold text-xs">Initial Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="rounded-none border-black" data-testid="select-status">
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
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="uppercase font-bold text-xs">Description</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Detailed description..." 
                        className="min-h-[150px] font-mono text-sm rounded-none border-black" 
                        {...field}
                        data-testid="textarea-description"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="comments"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="uppercase font-bold text-xs">Comments / Reproduction</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Additional context..." 
                        className="min-h-[100px] rounded-none border-black" 
                        {...field}
                        data-testid="textarea-comments"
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
                    <FormLabel className="uppercase font-bold text-xs">Evidence</FormLabel>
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

              <div className="flex justify-end pt-4">
                <Button type="submit" size="lg" className="w-full md:w-auto rounded-none bg-black text-white hover:bg-black/80" disabled={createMutation.isPending} data-testid="button-save-issue">
                  <Save className="w-4 h-4 mr-2" />
                  {createMutation.isPending ? "SAVING..." : "SAVE ISSUE"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </Layout>
  );
}
