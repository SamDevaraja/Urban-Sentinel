import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge, PriorityBadge } from "@/components/StatusBadge";
import { MapPlaceholder } from "@/components/MapPlaceholder";
import {
  ArrowLeft, MapPin, Calendar, Tag, Loader2, CheckCircle2, MessageSquarePlus,
} from "lucide-react";
import { mockIssues, mockIssueImages, mockIssueHistory, mockProfiles } from "@/lib/mockData";
import { toast } from "sonner";
import type { IssueStatus, IssueHistory } from "@/lib/types";

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

const AuthorityIssueDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const issue = mockIssues.find((i) => i.id === id);

  const [status, setStatus] = useState<IssueStatus>(issue?.status ?? "REPORTED");
  const [remark, setRemark] = useState("");
  const [history, setHistory] = useState<IssueHistory[]>(
    mockIssueHistory.filter((h) => h.issue_id === id),
  );

  if (!issue) {
    return (
      <div className="max-w-xl mx-auto text-center py-20">
        <h2 className="text-xl font-bold">Issue not found</h2>
        <Button onClick={() => navigate(-1)} className="mt-4">Go back</Button>
      </div>
    );
  }

  const reporter = mockProfiles.find((p) => p.id === issue.user_id);
  const images = Array.from(new Set([issue.image_url, ...mockIssueImages.filter((i) => i.issue_id === issue.id).map((i) => i.image_url)]));

  const updateStatus = (newStatus: IssueStatus) => {
    if (!remark.trim()) {
      toast.error("Please add a remark before updating status");
      return;
    }
    const entry: IssueHistory = {
      id: `h-${Date.now()}`,
      issue_id: issue.id,
      status: newStatus,
      remark: remark.trim(),
      updated_by: "Inspector Rao",
      created_at: new Date().toISOString(),
    };
    setHistory([...history, entry]);
    setStatus(newStatus);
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
                disabled={status === "IN_PROGRESS" || status === "RESOLVED"}
                className="bg-warning text-warning-foreground hover:opacity-90"
              >
                <Loader2 className="h-4 w-4 mr-1.5" /> Mark In Progress
              </Button>
              <Button
                onClick={() => updateStatus("RESOLVED")}
                disabled={status === "RESOLVED"}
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
            <p className="text-xs text-muted-foreground mt-2">{issue.latitude.toFixed(4)}, {issue.longitude.toFixed(4)}</p>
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
