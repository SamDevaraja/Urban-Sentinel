import { useParams, useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusBadge, PriorityBadge } from "@/components/StatusBadge";
import { MapPlaceholder } from "@/components/MapPlaceholder";
import { ArrowLeft, MapPin, Calendar, Tag, RotateCcw, MessageSquare } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { CivicIssue, IssueHistory, IssuePriority, IssueStatus } from "@/lib/types";

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

const IssueDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [safeError, setSafeError] = useState<string | null>(null);
  const [issue, setIssue] = useState<CivicIssue | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [history, setHistory] = useState<IssueHistory[]>([]);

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
      if (!supabase || !id) {
        if (mounted) {
          setLoading(false);
          setSafeError("Unable to load issue details.");
        }
        return;
      }

      try {
        const [issueRes, imagesRes, historyRes] = await Promise.all([
          supabase.from("civic_issues").select("*").eq("id", id).single(),
          supabase.from("issue_images").select("*").eq("issue_id", id),
          supabase.from("issue_history").select("*").eq("issue_id", id).order("created_at", { ascending: true }),
        ]);
        if (!mounted) return;

        if (issueRes.error) {
          setSafeError("Issue details could not be loaded.");
          return;
        }

        if (imagesRes.error || historyRes.error) {
          setSafeError("Some issue details could not be loaded.");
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

        const dbImages = (imagesRes.data ?? [])
          .map((img: any) => String(img.image_url ?? ""))
          .filter(Boolean);
        const uniqueImages = Array.from(new Set([mappedIssue.image_url, ...dbImages]));

        const mappedHistory: IssueHistory[] = (historyRes.data ?? []).map((h: any) => ({
          id: String(h.id),
          issue_id: String(h.issue_id ?? id),
          status: normalizeStatus(h.status),
          remark: String(h.remark ?? "Status updated"),
          updated_by: String(h.updated_by ?? "System"),
          created_at: String(h.created_at ?? new Date().toISOString()),
        }));

        setIssue(mappedIssue);
        setImages(uniqueImages);
        setHistory(mappedHistory);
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

  if (safeError && !issue) {
    return (
      <div className="max-w-xl mx-auto text-center py-20">
        <h2 className="text-xl font-bold">Unable to load issue</h2>
        <p className="mt-2 text-muted-foreground">{safeError}</p>
        <Button onClick={() => navigate(-1)} className="mt-4">Go back</Button>
      </div>
    );
  }

  if (!issue) {
    return (
      <div className="max-w-xl mx-auto text-center py-20">
        <h2 className="text-xl font-bold">Issue not found</h2>
        <Button onClick={() => navigate(-1)} className="mt-4">Go back</Button>
      </div>
    );
  }

  const uniqImages = Array.from(new Set(images));
  const isAuthority = user?.role === "AUTHORITY";
  const hasValidCoordinates =
    typeof issue.latitude === "number" &&
    typeof issue.longitude === "number" &&
    !Number.isNaN(issue.latitude) &&
    !Number.isNaN(issue.longitude) &&
    issue.latitude !== 0 &&
    issue.longitude !== 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="-ml-2">
        <ArrowLeft className="h-4 w-4 mr-1" /> Back
      </Button>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <div className="flex items-center gap-2 flex-wrap mb-3">
              <StatusBadge status={issue.status} />
              <PriorityBadge priority={issue.priority} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{issue.title}</h1>
            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5"><Tag className="h-4 w-4" /> {issue.category}</span>
              <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {issue.location}</span>
              <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> {formatDateTime(issue.created_at)}</span>
            </div>
            <p className="mt-4 leading-relaxed">{issue.description}</p>

            {issue.status === "RESOLVED" && !isAuthority && (
              <Button variant="outline" className="mt-5">
                <RotateCcw className="h-4 w-4 mr-1.5" /> Reopen issue
              </Button>
            )}

            {safeError && (
              <p className="mt-3 text-sm text-muted-foreground">{safeError}</p>
            )}
          </Card>

          {/* Gallery */}
          <Card className="p-5">
            <h2 className="font-semibold mb-3">Photos ({uniqImages.length})</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {uniqImages.map((src, i) => (
                <div key={i} className="aspect-square overflow-hidden rounded-md border bg-muted">
                  <img src={src} alt="" className="h-full w-full object-cover hover:scale-105 transition-transform" />
                </div>
              ))}
            </div>
          </Card>

          {/* Map */}
          <Card className="p-5">
            <h2 className="font-semibold mb-3">Location</h2>
            <MapPlaceholder issues={[issue]} basePath={isAuthority ? "/authority/issues" : "/issues"} height="h-72" interactive={false} />
            <p className="text-xs text-muted-foreground mt-2">
              {hasValidCoordinates ? `${issue.latitude.toFixed(4)}, ${issue.longitude.toFixed(4)}` : "Location unavailable"}
            </p>
          </Card>

          {isAuthority && (
            <Card className="p-5">
              <Button asChild className="w-full sm:w-auto">
                <Link to={`/authority/issues/${issue.id}`}>Open in Authority view →</Link>
              </Button>
            </Card>
          )}
        </div>

        {/* Timeline */}
        <div>
          <Card className="p-5 sticky top-20">
            <h2 className="font-semibold mb-4 flex items-center gap-2">
              <MessageSquare className="h-4 w-4" /> Activity Timeline
            </h2>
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

export default IssueDetail;
