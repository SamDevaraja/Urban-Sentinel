import { useEffect, useState } from "react";
import { PageHeader, EmptyState } from "@/components/PageHeader";
import { IssueCard } from "@/components/IssueCard";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { ListChecks, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import type { CivicIssue, IssuePriority, IssueStatus } from "@/lib/types";
import { supabase } from "@/lib/supabase";

const filters: { label: string; value: IssueStatus | "ALL" }[] = [
  { label: "All", value: "ALL" },
  { label: "Reported", value: "REPORTED" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Resolved", value: "RESOLVED" },
];

const MyReports = () => {
  const { user } = useAuth();
  const [filter, setFilter] = useState<IssueStatus | "ALL">("ALL");
  const [loading, setLoading] = useState(true);
  const [safeError, setSafeError] = useState<string | null>(null);
  const [mine, setMine] = useState<CivicIssue[]>([]);

  useEffect(() => {
    let mounted = true;

    const fallbackImage =
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3E%3Crect width='100%25' height='100%25' fill='%23e2e8f0'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' fill='%2364758b' font-size='24' dy='.3em'%3EIssue%3C/text%3E%3C/svg%3E";

    const normalizeStatus = (status: string | null | undefined): IssueStatus => {
      const normalized = (status ?? "").toUpperCase().replace(/\s+/g, "_");
      if (normalized === "REPORTED" || normalized === "IN_PROGRESS" || normalized === "RESOLVED") {
        return normalized;
      }
      return "REPORTED";
    };

    const normalizePriority = (priority: string | null | undefined): IssuePriority => {
      const normalized = (priority ?? "").toUpperCase();
      if (normalized === "HIGH" || normalized === "MEDIUM" || normalized === "LOW") return normalized;
      return "MEDIUM";
    };

    const load = async () => {
      if (!supabase || !user?.id) {
        if (mounted) {
          setLoading(false);
          setSafeError("Unable to load your reports right now.");
        }
        return;
      }

      try {
        const { data, error } = await supabase
          .from("civic_issues")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (!mounted) return;
        if (error) {
          setSafeError("Could not load your reports.");
          return;
        }

        const mapped: CivicIssue[] = (data ?? []).map((row: any) => ({
          id: String(row.id),
          user_id: String(row.user_id ?? user.id),
          title: String(row.title ?? "Untitled issue"),
          description: String(row.description ?? ""),
          category: String(row.category ?? "Other"),
          status: normalizeStatus(row.status),
          location: String(row.location ?? row.exact_location ?? "Unknown location"),
          latitude: Number(row.latitude ?? 0),
          longitude: Number(row.longitude ?? 0),
          image_url: String(row.image_url ?? fallbackImage),
          created_at: String(row.created_at ?? new Date().toISOString()),
          updated_at: String(row.updated_at ?? row.created_at ?? new Date().toISOString()),
          priority: normalizePriority(row.priority),
        }));

        setMine(mapped);
      } catch {
        if (mounted) {
          setSafeError("Could not load your reports.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    void load();
    return () => {
      mounted = false;
    };
  }, [user?.id]);
  const filtered = filter === "ALL" ? mine : mine.filter((i) => i.status === filter);

  return (
    <div className="max-w-6xl mx-auto">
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

      {loading ? (
        <EmptyState
          icon={ListChecks}
          title="Loading reports"
          description="Please wait while we fetch your reports."
        />
      ) : safeError ? (
        <EmptyState icon={ListChecks} title="Unable to load reports" description={safeError} />
      ) : filtered.length === 0 ? (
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
