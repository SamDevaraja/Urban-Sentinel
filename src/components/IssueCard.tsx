import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { StatusBadge, PriorityBadge } from "@/components/StatusBadge";
import { MapPin, Clock } from "lucide-react";
import type { CivicIssue } from "@/lib/types";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const IssueCard = ({ issue, basePath = "/issues" }: { issue: CivicIssue; basePath?: string }) => (
  <Link to={`${basePath}/${issue.id}`}>
    <Card className="overflow-hidden hover:shadow-elevated transition-shadow group cursor-pointer h-full">
      <div className="aspect-[16/10] overflow-hidden bg-muted">
        <img
          src={issue.image_url}
          alt={issue.title}
          loading="lazy"
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </div>
      <div className="p-4 space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <StatusBadge status={issue.status} />
          <PriorityBadge priority={issue.priority} />
          <span className="text-xs text-muted-foreground ml-auto">{issue.category}</span>
        </div>
        <h3 className="font-semibold leading-snug line-clamp-2 group-hover:text-primary transition-colors">
          {issue.title}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-2">{issue.description}</p>
        <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
          <span className="flex items-center gap-1 truncate">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="truncate">{issue.location}</span>
          </span>
          <span className="flex items-center gap-1 shrink-0 ml-2">
            <Clock className="h-3 w-3" />
            {formatDate(issue.created_at)}
          </span>
        </div>
      </div>
    </Card>
  </Link>
);
