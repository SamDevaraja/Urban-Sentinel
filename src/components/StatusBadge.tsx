import { cn } from "@/lib/utils";
import type { IssueStatus, IssuePriority, AlertSeverity } from "@/lib/types";

const statusStyles: Record<IssueStatus, string> = {
  REPORTED: "bg-destructive/10 text-destructive border-destructive/20",
  IN_PROGRESS: "bg-warning/10 text-warning border-warning/20",
  RESOLVED: "bg-success/10 text-success border-success/20",
};

const statusLabel: Record<IssueStatus, string> = {
  REPORTED: "Reported",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved",
};

export const StatusBadge = ({ status, className }: { status: IssueStatus; className?: string }) => (
  <span className={cn(
    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
    statusStyles[status], className,
  )}>
    <span className="h-1.5 w-1.5 rounded-full bg-current" />
    {statusLabel[status]}
  </span>
);

const priorityStyles: Record<IssuePriority, string> = {
  HIGH: "bg-destructive/10 text-destructive border-destructive/20",
  MEDIUM: "bg-warning/10 text-warning border-warning/20",
  LOW: "bg-muted text-muted-foreground border-border",
};

export const PriorityBadge = ({ priority, className }: { priority: IssuePriority; className?: string }) => (
  <span className={cn(
    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
    priorityStyles[priority], className,
  )}>
    {priority}
  </span>
);

const severityStyles: Record<AlertSeverity, string> = {
  CRITICAL: "bg-destructive text-destructive-foreground border-transparent",
  HIGH: "bg-destructive/10 text-destructive border-destructive/20",
  MEDIUM: "bg-warning/10 text-warning border-warning/20",
  LOW: "bg-info/10 text-info border-info/20",
};

export const SeverityBadge = ({ severity, className }: { severity: AlertSeverity; className?: string }) => (
  <span className={cn(
    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide",
    severityStyles[severity], className,
  )}>
    {severity}
  </span>
);
