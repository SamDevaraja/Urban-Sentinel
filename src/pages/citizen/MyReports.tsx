import { useState } from "react";
import { PageHeader, EmptyState } from "@/components/PageHeader";
import { IssueCard } from "@/components/IssueCard";
import { Button } from "@/components/ui/button";
import { mockIssues } from "@/lib/mockData";
import { useAuth } from "@/context/AuthContext";
import { ListChecks, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import type { IssueStatus } from "@/lib/types";

const filters: { label: string; value: IssueStatus | "ALL" }[] = [
  { label: "All", value: "ALL" },
  { label: "Reported", value: "REPORTED" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Resolved", value: "RESOLVED" },
];

const MyReports = () => {
  const { user } = useAuth();
  const [filter, setFilter] = useState<IssueStatus | "ALL">("ALL");

  const mine = mockIssues.filter((i) => i.user_id === (user?.id ?? "u1"));
  const filtered = filter === "ALL" ? mine : mine.filter((i) => i.status === filter);

  return (
    <div className="max-w-7xl">
      <PageHeader
        title="My Reports"
        description="Track the lifecycle of every issue you've raised."
        actions={
          <Button asChild className="bg-gradient-primary"><Link to="/report"><Plus className="h-4 w-4 mr-1" /> New Report</Link></Button>
        }
      />

      <div className="flex gap-2 flex-wrap mb-5">
        {filters.map((f) => {
          const count = f.value === "ALL" ? mine.length : mine.filter((i) => i.status === f.value).length;
          return (
            <Button
              key={f.value}
              variant={filter === f.value ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(f.value)}
            >
              {f.label} <span className="ml-1.5 text-xs opacity-70">{count}</span>
            </Button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="No reports here yet"
          description="When you submit civic issues, they'll appear here for tracking."
          action={<Button asChild><Link to="/report">Report your first issue</Link></Button>}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((i) => <IssueCard key={i.id} issue={i} />)}
        </div>
      )}
    </div>
  );
};

export default MyReports;
