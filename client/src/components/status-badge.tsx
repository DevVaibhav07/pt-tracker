import { cn } from "@/lib/utils";
import { Status } from "@/lib/store";

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

const statusConfig: Record<Status, string> = {
  'Solved': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  'Business Risk Accepted': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  'Not Resolved': 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  'In Progress': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  'Reopened': 'bg-purple-500/10 text-purple-400 border-purple-500/20',
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span className={cn(
      "inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border tracking-wide font-mono uppercase shadow-sm backdrop-blur-sm",
      statusConfig[status],
      className
    )}>
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-2 animate-pulse" />
      {status}
    </span>
  );
}
