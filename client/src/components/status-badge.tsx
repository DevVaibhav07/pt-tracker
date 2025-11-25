import { cn } from "@/lib/utils";

type Status = "Not Resolved" | "In Progress" | "Solved" | "Business Risk Accepted" | "Reopened";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

// Updated for Black & White / Monochrome Theme
// Using borders and grayscale backgrounds to distinguish, or very specific high contrast
const statusConfig: Record<string, string> = {
  'Solved': 'bg-white text-black border-black', 
  'Business Risk Accepted': 'bg-gray-200 text-black border-gray-400',
  'Not Resolved': 'bg-black text-white border-black', 
  'In Progress': 'bg-white text-black border-dashed border-black',
  'Reopened': 'bg-white text-black border-double border-black',
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span className={cn(
      "inline-flex items-center px-2.5 py-0.5 text-[10px] font-bold border uppercase tracking-wider",
      statusConfig[status],
      className
    )}>
      {/* Pulse dot removed for B&W static feel, or we can keep it black/white */}
      {status === 'Not Resolved' && <span className="mr-2 w-1.5 h-1.5 bg-white rounded-full animate-pulse" />}
      {status === 'Solved' && <span className="mr-2 w-1.5 h-1.5 bg-black rounded-full" />}
      {status}
    </span>
  );
}
