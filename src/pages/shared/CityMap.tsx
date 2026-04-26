import { useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { MapPlaceholder } from "@/components/MapPlaceholder";
import { Card } from "@/components/ui/card";
import { mockIssues } from "@/lib/mockData";
import type { IssueStatus } from "@/lib/types";

const filters: { label: string; value: IssueStatus | "ALL" }[] = [
  { label: "All", value: "ALL" },
  { label: "Reported", value: "REPORTED" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Resolved", value: "RESOLVED" },
];

const CityMap = ({ basePath = "/issues" }: { basePath?: string }) => {
  const [filter, setFilter] = useState<IssueStatus | "ALL">("ALL");
  const filtered = filter === "ALL" ? mockIssues : mockIssues.filter((i) => i.status === filter);

  return (
    <div className="max-w-7xl space-y-5">
      <PageHeader title="City Map" description="Geographic overview of all civic issues across the city." />

      <div className="flex gap-2 flex-wrap">
        {filters.map((f) => (
          <Button key={f.value} variant={filter === f.value ? "default" : "outline"} size="sm" onClick={() => setFilter(f.value)}>
            {f.label}
            <span className="ml-1.5 text-xs opacity-70">
              {f.value === "ALL" ? mockIssues.length : mockIssues.filter((i) => i.status === f.value).length}
            </span>
          </Button>
        ))}
      </div>

      <MapPlaceholder issues={filtered} basePath={basePath} />

      <div className="grid grid-cols-3 gap-3">
        {(["REPORTED", "IN_PROGRESS", "RESOLVED"] as IssueStatus[]).map((s) => (
          <Card key={s} className="p-3 flex items-center gap-3">
            <span className={`h-3 w-3 rounded-full ${
              s === "REPORTED" ? "bg-destructive" : s === "IN_PROGRESS" ? "bg-warning" : "bg-success"
            }`} />
            <div className="text-sm">
              <p className="font-medium capitalize">{s.replace("_", " ").toLowerCase()}</p>
              <p className="text-xs text-muted-foreground">{mockIssues.filter((i) => i.status === s).length} issues</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default CityMap;
