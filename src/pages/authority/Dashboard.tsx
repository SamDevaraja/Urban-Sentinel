import { Link } from "react-router-dom";
import { PageHeader } from "@/components/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge, PriorityBadge } from "@/components/StatusBadge";
import {
  Folder, Inbox, Loader2, CheckCircle2, Search, ArrowUpRight, TrendingUp, Camera
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { CivicIssue, IssuePriority, IssueStatus } from "@/lib/types";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

const AuthorityDashboard = () => {
  const [filter, setFilter] = useState<IssueStatus | "ALL">("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [safeError, setSafeError] = useState<string | null>(null);
  const [issues, setIssues] = useState<CivicIssue[]>([]);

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
          setSafeError("Unable to load issues right now.");
          setLoading(false);
        }
        return;
      }
      try {
        const { data, error } = await supabase.from("civic_issues").select("*").order("created_at", { ascending: false });
        if (!mounted) return;
        if (error) {
          setSafeError("Unable to load issues right now.");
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
        if (mounted) setSafeError("Unable to load issues right now.");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const total = issues.length;
  const reported = issues.filter((i) => i.status === "REPORTED").length;
  const progress = issues.filter((i) => i.status === "IN_PROGRESS").length;
  const resolved = issues.filter((i) => i.status === "RESOLVED").length;

  const kpis = [
    { label: "Total Issues", value: total, icon: Folder, tone: "text-foreground", bg: "bg-muted", trend: "+12%" },
    { label: "Reported", value: reported, icon: Inbox, tone: "text-destructive", bg: "bg-destructive/10", trend: "+3" },
    { label: "In Progress", value: progress, icon: Loader2, tone: "text-warning", bg: "bg-warning/10", trend: "+5" },
    { label: "Resolved", value: resolved, icon: CheckCircle2, tone: "text-success", bg: "bg-success/10", trend: "+8" },
  ];

  const filtered = useMemo(() => issues
    .filter((i) => filter === "ALL" || i.status === filter)
    .filter((i) => !search || i.title.toLowerCase().includes(search.toLowerCase()) || i.location.toLowerCase().includes(search.toLowerCase())), [filter, issues, search]);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader title="Authority Dashboard" description="Monitor, prioritize, and resolve civic issues across the city." />
        <Button asChild className="bg-gradient-primary">
          <Link to="/authority/surveillance">
            <Camera className="mr-2 h-4 w-4" /> Live Surveillance
          </Link>
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((k) => (
          <Card key={k.label} className="p-5">
            <div className="flex items-start justify-between">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${k.bg} ${k.tone}`}>
                <k.icon className="h-5 w-5" />
              </div>
              <span className="text-xs flex items-center gap-0.5 text-success font-medium">
                <TrendingUp className="h-3 w-3" /> {k.trend}
              </span>
            </div>
            <p className="text-sm text-muted-foreground mt-3">{k.label}</p>
            <p className="text-3xl font-bold mt-0.5">{k.value}</p>
          </Card>
        ))}
      </div>

      {/* Issues table */}
      <Card>
        {loading && <p className="p-4 text-sm text-muted-foreground">Loading issues...</p>}
        {!loading && safeError && <p className="p-4 text-sm text-muted-foreground">{safeError}</p>}
        <div className="p-4 sm:p-5 border-b flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold">Active Issues</h2>
            <p className="text-xs text-muted-foreground">{filtered.length} of {total} shown</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 sm:w-56 h-9" />
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {(["ALL", "REPORTED", "IN_PROGRESS", "RESOLVED"] as const).map((f) => (
                <Button key={f} variant={filter === f ? "default" : "outline"} size="sm" onClick={() => setFilter(f)} className="h-9">
                  {f === "ALL" ? "All" : f.replace("_", " ")}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="text-left font-medium px-4 py-3">Issue</th>
                <th className="text-left font-medium px-4 py-3 hidden md:table-cell">Category</th>
                <th className="text-left font-medium px-4 py-3 hidden lg:table-cell">Location</th>
                <th className="text-left font-medium px-4 py-3">Priority</th>
                <th className="text-left font-medium px-4 py-3">Status</th>
                <th className="text-left font-medium px-4 py-3 hidden sm:table-cell">Reported</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map((i) => (
                <tr key={i.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 max-w-xs">
                    <Link to={`/authority/issues/${i.id}`} className="font-medium hover:text-primary line-clamp-1">{i.title}</Link>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">{i.category}</td>
                  <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground truncate max-w-[200px]">{i.location}</td>
                  <td className="px-4 py-3"><PriorityBadge priority={i.priority} /></td>
                  <td className="px-4 py-3"><StatusBadge status={i.status} /></td>
                  <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground text-xs">{formatDate(i.created_at)}</td>
                  <td className="px-4 py-3">
                    <Button asChild variant="ghost" size="icon" className="h-8 w-8">
                      <Link to={`/authority/issues/${i.id}`}><ArrowUpRight className="h-4 w-4" /></Link>
                    </Button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="text-center text-muted-foreground py-12">No issues match your filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default AuthorityDashboard;
