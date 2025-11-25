import { useIssueStore, Issue } from "@/lib/store";
import { useMemo } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function ComplianceDashboard() {
  const { getAllIssues } = useIssueStore();
  const issues = getAllIssues();

  const metrics = useMemo(() => {
    const total = issues.length;
    if (total === 0) return null;

    const solved = issues.filter(i => i.status === 'Solved').length;
    const riskAccepted = issues.filter(i => i.status === 'Business Risk Accepted').length;
    const compliantCount = solved + riskAccepted;
    
    const open = issues.filter(i => ['Not Resolved', 'In Progress', 'Reopened'].includes(i.status)).length;
    
    // Severity breakdown for OPEN issues
    const openIssues = issues.filter(i => ['Not Resolved', 'In Progress', 'Reopened'].includes(i.status));
    const high = openIssues.filter(i => i.severity === 'Critical' || i.severity === 'High').length;
    const medium = openIssues.filter(i => i.severity === 'Medium').length;
    const low = openIssues.filter(i => i.severity === 'Low' || i.severity === 'Info').length;

    return {
      total,
      compliantCount,
      complianceRate: Math.round((compliantCount / total) * 100),
      openCount: open,
      openRate: Math.round((open / total) * 100),
      severity: { high, medium, low }
    };
  }, [issues]);

  if (!metrics) return null;

  const complianceData = [
    { name: 'Compliant', value: metrics.complianceRate, color: '#000000' }, // Black
    { name: 'Non-Compliant', value: 100 - metrics.complianceRate, color: '#e5e5e5' }, // Light Gray
  ];

  const openData = [
    { name: 'Open', value: metrics.openRate, color: '#000000' },
    { name: 'Closed', value: 100 - metrics.openRate, color: '#e5e5e5' },
  ];

  const severityData = [
    { name: 'High/Crit', value: metrics.severity.high, color: '#000000' },
    { name: 'Medium', value: metrics.severity.medium, color: '#737373' }, // Neutral Gray
    { name: 'Low/Info', value: metrics.severity.low, color: '#d4d4d4' }, // Light Gray
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 animate-in fade-in slide-in-from-top-4 duration-700">
      {/* Compliance Gauge */}
      <Card className="rounded-none border border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Compliance Score</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[120px] relative flex items-center justify-center">
             <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={complianceData}
                  cx="50%"
                  cy="100%"
                  startAngle={180}
                  endAngle={0}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={0}
                  dataKey="value"
                  stroke="none"
                >
                  {complianceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute bottom-0 flex flex-col items-center">
              <span className="text-4xl font-black tracking-tighter">{metrics.complianceRate}%</span>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-center border-t border-dashed border-black/20 pt-4">
             <div>
               <p className="text-[10px] uppercase font-bold text-muted-foreground">Compliant</p>
               <p className="font-mono font-bold">{metrics.compliantCount}</p>
             </div>
             <div>
               <p className="text-[10px] uppercase font-bold text-muted-foreground">Total Findings</p>
               <p className="font-mono font-bold">{metrics.total}</p>
             </div>
          </div>
        </CardContent>
      </Card>

      {/* Open Issues Gauge */}
      <Card className="rounded-none border border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Open Findings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[120px] relative flex items-center justify-center">
             <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={openData}
                  cx="50%"
                  cy="100%"
                  startAngle={180}
                  endAngle={0}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={0}
                  dataKey="value"
                  stroke="none"
                >
                  {openData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute bottom-0 flex flex-col items-center">
              <span className="text-4xl font-black tracking-tighter">{metrics.openRate}%</span>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-center border-t border-dashed border-black/20 pt-4">
             <div>
               <p className="text-[10px] uppercase font-bold text-muted-foreground">Active</p>
               <p className="font-mono font-bold">{metrics.openCount}</p>
             </div>
             <div>
               <p className="text-[10px] uppercase font-bold text-muted-foreground">Closed</p>
               <p className="font-mono font-bold">{metrics.total - metrics.openCount}</p>
             </div>
          </div>
        </CardContent>
      </Card>

      {/* Severity Breakdown */}
      <Card className="rounded-none border border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Remaining Risk</CardTitle>
        </CardHeader>
        <CardContent>
           <div className="h-[120px] flex items-end justify-center gap-4 pb-2 px-4">
              <div className="flex flex-col items-center gap-1 w-1/3 group cursor-default">
                <div className="w-full bg-black transition-all duration-500 group-hover:bg-black/80 relative" style={{ height: `${Math.max(10, (metrics.severity.high / metrics.openCount) * 80)}px` }}>
                   <span className="absolute -top-6 left-1/2 -translate-x-1/2 font-bold font-mono opacity-0 group-hover:opacity-100 transition-opacity">{metrics.severity.high}</span>
                </div>
                <span className="text-[10px] font-bold uppercase">High</span>
              </div>
              <div className="flex flex-col items-center gap-1 w-1/3 group cursor-default">
                <div className="w-full bg-neutral-500 transition-all duration-500 group-hover:bg-neutral-500/80 relative" style={{ height: `${Math.max(10, (metrics.severity.medium / metrics.openCount) * 80)}px` }}>
                   <span className="absolute -top-6 left-1/2 -translate-x-1/2 font-bold font-mono opacity-0 group-hover:opacity-100 transition-opacity">{metrics.severity.medium}</span>
                </div>
                <span className="text-[10px] font-bold uppercase">Med</span>
              </div>
              <div className="flex flex-col items-center gap-1 w-1/3 group cursor-default">
                <div className="w-full bg-neutral-300 transition-all duration-500 group-hover:bg-neutral-300/80 relative" style={{ height: `${Math.max(10, (metrics.severity.low / metrics.openCount) * 80)}px` }}>
                   <span className="absolute -top-6 left-1/2 -translate-x-1/2 font-bold font-mono opacity-0 group-hover:opacity-100 transition-opacity">{metrics.severity.low}</span>
                </div>
                <span className="text-[10px] font-bold uppercase">Low</span>
              </div>
           </div>
           <div className="mt-4 text-center border-t border-dashed border-black/20 pt-4">
              <p className="text-[10px] uppercase font-bold text-muted-foreground">Risk Distribution (Open Issues)</p>
           </div>
        </CardContent>
      </Card>
    </div>
  );
}
