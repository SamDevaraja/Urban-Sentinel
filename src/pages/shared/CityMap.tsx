import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { MapPlaceholder } from "@/components/MapPlaceholder";
import { Card } from "@/components/ui/card";
import type { CivicIssue, IssuePriority, IssueStatus } from "@/lib/types";
import { supabase } from "@/lib/supabase";

const filters: { label: string; value: IssueStatus | "ALL" }[] = [
  { label: "All", value: "ALL" },
  { label: "Reported", value: "REPORTED" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Resolved", value: "RESOLVED" },
];

const CityMap = ({ basePath = "/issues" }: { basePath?: string }) => {
  const [filter, setFilter] = useState<IssueStatus | "ALL">("ALL");
  const [issues, setIssues] = useState<CivicIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [safeError, setSafeError] = useState<string | null>(null);

  const filtered = useMemo(
    () => (filter === "ALL" ? issues : issues.filter((i) => i.status === filter)),
    [filter, issues]
  );

  useEffect(() => {
    let mounted = true;

    const fallbackImage =
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3E%3Crect width='100%25' height='100%25' fill='%23e2e8f0'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' fill='%2364758b' font-size='24' dy='.3em'%3EIssue%3C/text%3E%3C/svg%3E";
    const normalizeStatus = (status: string | null | undefined): IssueStatus => {
      const normalized = (status ?? "").toUpperCase().replace(/\s+/g, "_");
      if (normalized === "REPORTED" || normalized === "IN_PROGRESS" || normalized === "RESOLVED") return normalized;
      return "REPORTED";
    };
    const normalizePriority = (priority: string | null | undefined): IssuePriority => {
      const normalized = (priority ?? "").toUpperCase();
      if (normalized === "HIGH" || normalized === "MEDIUM" || normalized === "LOW") return normalized;
      return "MEDIUM";
    };

    const load = async () => {
      if (!supabase) {
        if (mounted) {
          setSafeError("Unable to load map data right now.");
          setLoading(false);
        }
        return;
      }

      try {
        const { data, error } = await supabase.from("civic_issues").select("*").order("created_at", { ascending: false });
        if (!mounted) return;
        if (error) {
          setSafeError("Unable to load map data right now.");
          return;
        }

        const mapped: CivicIssue[] = (data ?? []).map((row: any) => ({
          id: String(row.id),
          user_id: String(row.user_id ?? ""),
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
        setIssues(mapped);
      } catch {
        if (mounted) setSafeError("Unable to load map data right now.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <PageHeader title="City Map" description="Geographic overview of all civic issues across the city." />

      <div className="flex gap-2 flex-wrap">
        {filters.map((f) => (
          <Button key={f.value} variant={filter === f.value ? "default" : "outline"} size="sm" onClick={() => setFilter(f.value)}>
            {f.label}
            <span className="ml-1.5 text-xs opacity-70">
              {f.value === "ALL" ? issues.length : issues.filter((i) => i.status === f.value).length}
            </span>
          </Button>
        ))}
      </div>

      {loading ? (
        <Card className="p-4 text-sm text-muted-foreground">Loading map data...</Card>
      ) : safeError ? (
        <Card className="p-4 text-sm text-muted-foreground">{safeError}</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-4 text-sm text-muted-foreground">No issues available for map preview.</Card>
      ) : (
        <MapPlaceholder issues={filtered} basePath={basePath} />
      )}

      <div className="grid grid-cols-3 gap-3">
        {(["REPORTED", "IN_PROGRESS", "RESOLVED"] as IssueStatus[]).map((s) => (
          <Card key={s} className="p-3 flex items-center gap-3">
            <span className={`h-3 w-3 rounded-full ${
              s === "REPORTED" ? "bg-destructive" : s === "IN_PROGRESS" ? "bg-warning" : "bg-success"
            }`} />
            <div className="text-sm">
              <p className="font-medium capitalize">{s.replace("_", " ").toLowerCase()}</p>
              <p className="text-xs text-muted-foreground">{issues.filter((i) => i.status === s).length} issues</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default CityMap;
