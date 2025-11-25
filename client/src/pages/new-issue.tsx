import Layout from "@/components/layout";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useIssueStore, Status } from "@/lib/store";
import { useLocation } from "wouter";
import { generateReport } from "@/lib/pdf-generator";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ScreenshotUpload } from "@/components/screenshot-upload";
import { ArrowLeft, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  displayId: z.string().min(1, "ID is required"),
  category: z.string().min(1, "Category is required"),
  description: z.string().min(10, "Description needs to be at least 10 characters"),
  status: z.enum(['Solved', 'Business Risk Accepted', 'Not Resolved', 'In Progress', 'Reopened'] as [string, ...string[]]),
  comments: z.string().optional(),
  proofs: z.array(z.string()).optional(),
});

export default function NewIssue() {
  const { addIssue, issues } = useIssueStore();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      displayId: "",
      category: "",
      description: "",
      status: "Not Resolved",
      comments: "",
      proofs: [],
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    addIssue({
      displayId: values.displayId,
      category: values.category,
      description: values.description,
      status: values.status as Status,
      comments: values.comments || "",
      proofs: values.proofs || [],
    });

    // Generate PDF immediately as requested
    // We need to fetch the latest issues including the one we just added.
    // Since addIssue updates the store synchronously in this mock impl, we can grab it.
    // However, best practice is to pass the new list.
    // For simplicity, we'll trigger it with the new item added manually for the report generation or just wait a tick.
    // Let's just generate report for all issues + this one.
    
    toast({
      title: "Issue Created",
      description: "The issue has been saved and PDF report generated.",
    });

    // Small delay to allow store update to propagate if needed, or just redirect
    setTimeout(() => {
       // Generate report with fresh data
       const currentIssues = useIssueStore.getState().issues;
       generateReport(currentIssues);
       setLocation("/");
    }, 500);
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">New Issue</h2>
            <p className="text-muted-foreground">Log a new vulnerability finding.</p>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="displayId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Issue ID</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. VULN-001" className="font-mono" {...field} />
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
                      <FormLabel>Category</FormLabel>
                      <FormControl>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="XSS">Cross-Site Scripting (XSS)</SelectItem>
                            <SelectItem value="SQLi">SQL Injection</SelectItem>
                            <SelectItem value="Auth">Authentication Bypass</SelectItem>
                            <SelectItem value="Config">Misconfiguration</SelectItem>
                            <SelectItem value="Logic">Business Logic Error</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        {/* Fallback input if they want custom categories - for now select is fine or we can make it a combobox */}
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
                    <FormLabel>Status</FormLabel>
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
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Detailed description of the vulnerability..." 
                        className="min-h-[150px] font-mono text-sm" 
                        {...field} 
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
                    <FormLabel>Comments / Reproduction Steps</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Add any additional context..." 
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
                    <FormLabel>Proof of Concept (Screenshots)</FormLabel>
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
                <Button type="submit" size="lg" className="w-full md:w-auto">
                  <Save className="w-4 h-4 mr-2" />
                  Save Issue & Generate Report
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </Layout>
  );
}
