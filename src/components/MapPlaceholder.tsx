import { Card } from "@/components/ui/card";
import { MapPin } from "lucide-react";
import type { CivicIssue } from "@/lib/types";
import { useNavigate } from "react-router-dom";
import { StatusBadge } from "@/components/StatusBadge";

const statusDot: Record<CivicIssue["status"], string> = {
  REPORTED: "bg-destructive",
  IN_PROGRESS: "bg-warning",
  RESOLVED: "bg-success",
};

export const MapPlaceholder = ({
  issues, basePath = "/issues", height = "h-[500px]", interactive = true,
}: {
  issues: CivicIssue[];
  basePath?: string;
  height?: string;
  interactive?: boolean;
}) => {
  const navigate = useNavigate();

  return (
    <Card className={`relative ${height} overflow-hidden border`}>
      {/* Faux map grid */}
      <div className="absolute inset-0" style={{
        backgroundImage:
          "linear-gradient(hsl(var(--border)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--border)) 1px, transparent 1px)",
        backgroundSize: "40px 40px",
        backgroundColor: "hsl(var(--muted) / 0.4)",
      }} />
      {/* Faux roads */}
      <div className="absolute inset-x-0 top-1/3 h-3 bg-background/80 border-y border-border" />
      <div className="absolute inset-y-0 left-1/2 w-3 bg-background/80 border-x border-border" />
      <div className="absolute top-2/3 left-0 right-1/4 h-2 bg-background/60 border-y border-border" />

      {/* Markers */}
      {issues.map((issue, i) => {
        // pseudo-random positions from id
        const seed = issue.id.charCodeAt(issue.id.length - 1) + i * 13;
        const top = 10 + (seed * 7) % 75;
        const left = 8 + (seed * 11) % 80;
        return (
          <button
            key={issue.id}
            type="button"
            onClick={() => interactive && navigate(`${basePath}/${issue.id}`)}
            style={{ top: `${top}%`, left: `${left}%` }}
            className="absolute -translate-x-1/2 -translate-y-full group focus:outline-none"
          >
            <div className="relative">
              <MapPin className={`h-7 w-7 drop-shadow-md ${
                issue.status === "REPORTED" ? "text-destructive" :
                issue.status === "IN_PROGRESS" ? "text-warning" : "text-success"
              }`} fill="currentColor" />
              <span className={`absolute -top-0.5 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full ring-2 ring-background ${statusDot[issue.status]} animate-pulse-soft`} />
            </div>
            <div className="invisible group-hover:visible absolute bottom-full left-1/2 -translate-x-1/2 mb-1 w-56 rounded-md border bg-popover p-2 shadow-elevated z-10 text-left">
              <div className="flex items-center gap-2 mb-1">
                <StatusBadge status={issue.status} className="text-[10px] py-0" />
              </div>
              <p className="text-xs font-medium line-clamp-2">{issue.title}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{issue.location}</p>
            </div>
          </button>
        );
      })}

      <div className="absolute bottom-3 left-3 rounded-md bg-background/90 backdrop-blur px-3 py-2 text-xs shadow-card border">
        <div className="font-medium mb-1">Map preview</div>
        <div className="text-muted-foreground text-[11px]">Live map integration coming soon</div>
      </div>
    </Card>
  );
};
