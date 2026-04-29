import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge, PriorityBadge } from "@/components/StatusBadge";
import { MapPlaceholder } from "@/components/MapPlaceholder";
import {
  ArrowLeft, MapPin, Calendar, Tag, Loader2, CheckCircle2, MessageSquarePlus,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import type { CivicIssue, IssueHistory, IssuePriority, IssueStatus, Profile } from "@/lib/types";

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

const AuthorityIssueDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [safeError, setSafeError] = useState<string | null>(null);
  const [issue, setIssue] = useState<CivicIssue | null>(null);
  const [reporter, setReporter] = useState<Profile | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [status, setStatus] = useState<IssueStatus>("REPORTED");
  const [remark, setRemark] = useState("");
  const [history, setHistory] = useState<IssueHistory[]>([]);

  const canMoveToInProgress = useMemo(() => status === "REPORTED", [status]);
  const canMoveToResolved = useMemo(() => status === "IN_PROGRESS", [status]);

  useEffect(() => {
    let mounted = true;

    const fallbackImage =
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3E%3Crect width='100%25' height='100%25' fill='%23e2e8f0'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' fill='%2364758b' font-size='24' dy='.3em'%3EIssue%3C/text%3E%3C/svg%3E";
    const normalizeStatus = (value: string | null | undefined): IssueStatus => {
      const normalized = (value ?? "").toUpperCase().replace(/\s+/g, "_");
      if (normalized === "REPORTED" || normalized === "IN_PROGRESS" || normalized === "RESOLVED") return normalized;
      return "REPORTED";
    };
    const normalizePriority = (value: string | null | undefined): IssuePriority => {
      const normalized = (value ?? "").toUpperCase();
      if (normalized === "HIGH" || normalized === "MEDIUM" || normalized === "LOW") return normalized;
      return "MEDIUM";
    };

    const load = async () => {
      if (!supabase || !id) {
        if (mounted) {
          setSafeError("Unable to load issue details.");
          setLoading(false);
        }
        return;
      }

      try {
        const [issueRes, imageRes, historyRes] = await Promise.all([
          supabase.from("civic_issues").select("*").eq("id", id).single(),
          supabase.from("issue_images").select("*").eq("issue_id", id),
          supabase.from("issue_history").select("*").eq("issue_id", id).order("created_at", { ascending: true }),
        ]);

        if (!mounted) return;
        if (issueRes.error || !issueRes.data) {
          setSafeError("Issue details could not be loaded.");
          return;
        }

        const row = issueRes.data as any;
        const parsedLatitude = row.latitude == null ? Number.NaN : Number(row.latitude);
        const parsedLongitude = row.longitude == null ? Number.NaN : Number(row.longitude);

        const mappedIssue: CivicIssue = {
          id: String(row.id),
          user_id: String(row.user_id ?? ""),
          title: String(row.title ?? "Untitled issue"),
          description: String(row.description ?? ""),
          category: String(row.category ?? "Other"),
          status: normalizeStatus(row.status),
          location: String(row.location ?? row.exact_location ?? "Unknown location"),
          latitude: parsedLatitude,
          longitude: parsedLongitude,
          image_url: String(row.image_url ?? fallbackImage),
          created_at: String(row.created_at ?? new Date().toISOString()),
          updated_at: String(row.updated_at ?? row.created_at ?? new Date().toISOString()),
          priority: normalizePriority(row.priority),
        };

        const imageUrls = Array.from(
          new Set([mappedIssue.image_url, ...(imageRes.data ?? []).map((img: any) => String(img.image_url ?? "")).filter(Boolean)])
        );

        const mappedHistory: IssueHistory[] = (historyRes.data ?? []).map((h: any) => ({
          id: String(h.id),
          issue_id: String(h.issue_id ?? id),
          status: normalizeStatus(h.status),
          remark: String(h.remark ?? "Status updated"),
          updated_by: String(h.updated_by ?? "Authority"),
          created_at: String(h.created_at ?? new Date().toISOString()),
        }));

        setIssue(mappedIssue);
        setStatus(mappedIssue.status);
        setImages(imageUrls);
        setHistory(mappedHistory);

        const profileRes = await supabase.from("profiles").select("*").eq("id", mappedIssue.user_id).single();
        if (!profileRes.error && profileRes.data) {
          setReporter({
            id: String((profileRes.data as any).id),
            full_name: String((profileRes.data as any).full_name ?? "Citizen"),
            email: String((profileRes.data as any).email ?? ""),
            role: String((profileRes.data as any).role ?? "citizen").toUpperCase() === "AUTHORITY" ? "AUTHORITY" : "CITIZEN",
          });
        }
      } catch {
        if (mounted) setSafeError("Issue details could not be loaded.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void load();
    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-xl mx-auto text-center py-20">
        <h2 className="text-xl font-bold">Loading issue details...</h2>
      </div>
    );
  }

  if (!issue || (safeError && !issue)) {
    return (
      <div className="max-w-xl mx-auto text-center py-20">
        <h2 className="text-xl font-bold">Issue not found</h2>
        {safeError && <p className="mt-2 text-muted-foreground">{safeError}</p>}
        <Button onClick={() => navigate(-1)} className="mt-4">Go back</Button>
      </div>
    );
  }

  const hasValidCoordinates =
    typeof issue.latitude === "number" &&
    typeof issue.longitude === "number" &&
    !Number.isNaN(issue.latitude) &&
    !Number.isNaN(issue.longitude) &&
    issue.latitude !== 0 &&
    issue.longitude !== 0;

  const updateStatus = async (newStatus: IssueStatus) => {
    if (!remark.trim()) {
      toast.error("Please add a remark before updating status");
      return;
    }
    if (!supabase) {
      toast.error("Unable to update status right now.");
      return;
    }

    if (newStatus === "IN_PROGRESS" && !canMoveToInProgress) {
      toast.error("This issue cannot move to In Progress from current status.");
      return;
    }
    if (newStatus === "RESOLVED" && !canMoveToResolved) {
      toast.error("Issue must be In Progress before resolving.");
      return;
    }

    const updateIssueRes = await supabase.from("civic_issues").update({ status: newStatus }).eq("id", issue.id);
    if (updateIssueRes.error) {
      toast.error("Failed to update issue status.");
      return;
    }

    const historyInsertRes = await supabase.from("issue_history").insert({
      issue_id: issue.id,
      status: newStatus,
      remark: remark.trim(),
      updated_by: "Authority",
    });
    if (historyInsertRes.error) {
      toast.error("Status updated, but timeline note could not be saved.");
    }

    const entry: IssueHistory = {
      id: `h-${Date.now()}`,
      issue_id: issue.id,
      status: newStatus,
      remark: remark.trim(),
      updated_by: "Authority",
      created_at: new Date().toISOString(),
    };
    setHistory([...history, entry]);
    setStatus(newStatus);
    setIssue({ ...issue, status: newStatus, updated_at: new Date().toISOString() });
    setRemark("");
    toast.success(`Status updated to ${newStatus.replace("_", " ")}`);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="-ml-2">
        <ArrowLeft className="h-4 w-4 mr-1" /> Back
      </Button>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <div className="flex items-center gap-2 flex-wrap mb-3">
              <StatusBadge status={status} />
              <PriorityBadge priority={issue.priority} />
              <span className="text-xs text-muted-foreground ml-auto">
                Reported by <span className="font-medium text-foreground">{reporter?.full_name ?? "Citizen"}</span>
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{issue.title}</h1>
            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5"><Tag className="h-4 w-4" /> {issue.category}</span>
              <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {issue.location}</span>
              <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> {formatDateTime(issue.created_at)}</span>
            </div>
            <p className="mt-4 leading-relaxed">{issue.description}</p>
          </Card>

          {/* Action panel */}
          <Card className="p-5">
            <h2 className="font-semibold mb-3 flex items-center gap-2">
              <MessageSquarePlus className="h-4 w-4" /> Update Status
            </h2>
            <Textarea
              rows={3}
              placeholder="Add a remark for this update (visible to citizen)…"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
            />
            <div className="flex flex-wrap gap-2 mt-3">
              <Button
                onClick={() => updateStatus("IN_PROGRESS")}
                disabled={!canMoveToInProgress}
                className="bg-warning text-warning-foreground hover:opacity-90"
              >
                <Loader2 className="h-4 w-4 mr-1.5" /> Mark In Progress
              </Button>
              <Button
                onClick={() => updateStatus("RESOLVED")}
                disabled={!canMoveToResolved}
                className="bg-success text-success-foreground hover:opacity-90"
              >
                <CheckCircle2 className="h-4 w-4 mr-1.5" /> Mark Resolved
              </Button>
            </div>
          </Card>

          {/* Gallery */}
          <Card className="p-5">
            <h2 className="font-semibold mb-3">Evidence Photos ({images.length})</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {images.map((src, i) => (
                <div key={i} className="aspect-square overflow-hidden rounded-md border bg-muted">
                  <img src={src} alt="" className="h-full w-full object-cover hover:scale-105 transition-transform" />
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold mb-3">Location</h2>
            <MapPlaceholder issues={[issue]} basePath="/authority/issues" height="h-72" interactive={false} />
            <p className="text-xs text-muted-foreground mt-2">
              {hasValidCoordinates ? `${issue.latitude.toFixed(4)}, ${issue.longitude.toFixed(4)}` : "Location unavailable"}
            </p>
          </Card>
        </div>

        {/* Timeline */}
        <div>
          <Card className="p-5 lg:sticky lg:top-20">
            <h2 className="font-semibold mb-4">Activity Timeline</h2>
            <ol className="relative border-l border-border ml-2 space-y-5">
              {history.map((h) => (
                <li key={h.id} className="ml-5">
                  <span className={`absolute -left-[7px] flex h-3.5 w-3.5 items-center justify-center rounded-full ring-4 ring-background ${
                    h.status === "REPORTED" ? "bg-destructive" :
                    h.status === "IN_PROGRESS" ? "bg-warning" : "bg-success"
                  }`} />
                  <div className="flex items-center gap-2 flex-wrap">
                    <StatusBadge status={h.status} className="text-[10px]" />
                    <span className="text-xs text-muted-foreground">{formatDateTime(h.created_at)}</span>
                  </div>
                  <p className="text-sm mt-1.5">{h.remark}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">— {h.updated_by}</p>
                </li>
              ))}
              {history.length === 0 && (
                <p className="text-sm text-muted-foreground ml-2">No activity yet.</p>
              )}
            </ol>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AuthorityIssueDetail;
