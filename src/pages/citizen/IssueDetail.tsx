import { useParams, useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusBadge, PriorityBadge } from "@/components/StatusBadge";
import { MapPlaceholder } from "@/components/MapPlaceholder";
import { ArrowLeft, MapPin, Calendar, Tag, RotateCcw, MessageSquare } from "lucide-react";
import { mockIssues, mockIssueImages, mockIssueHistory } from "@/lib/mockData";
import { useAuth } from "@/context/AuthContext";

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

const IssueDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const issue = mockIssues.find((i) => i.id === id);

  if (!issue) {
    return (
      <div className="max-w-xl mx-auto text-center py-20">
        <h2 className="text-xl font-bold">Issue not found</h2>
        <Button onClick={() => navigate(-1)} className="mt-4">Go back</Button>
      </div>
    );
  }

  const images = [issue.image_url, ...mockIssueImages.filter((i) => i.issue_id === issue.id).map((i) => i.image_url)];
  const uniqImages = Array.from(new Set(images));
  const history = mockIssueHistory.filter((h) => h.issue_id === issue.id).sort((a, b) => +new Date(a.created_at) - +new Date(b.created_at));
  const isAuthority = user?.role === "AUTHORITY";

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
            <p className="text-xs text-muted-foreground mt-2">{issue.latitude.toFixed(4)}, {issue.longitude.toFixed(4)}</p>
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
