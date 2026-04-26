import { PageHeader, EmptyState } from "@/components/PageHeader";
import { Card } from "@/components/ui/card";
import { SeverityBadge } from "@/components/StatusBadge";
import { Siren, AlertTriangle } from "lucide-react";
import { mockAlerts } from "@/lib/mockData";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

const Alerts = () => {
  return (
    <div className="max-w-4xl">
      <PageHeader title="City Alerts" description="Critical updates and citywide warnings." />

      {mockAlerts.length === 0 ? (
        <EmptyState icon={Siren} title="No active alerts" description="When the city issues warnings, they'll appear here." />
      ) : (
        <div className="space-y-3">
          {mockAlerts.map((a) => (
            <Card key={a.id} className={`p-5 border-l-4 ${
              a.severity === "CRITICAL" ? "border-l-destructive" :
              a.severity === "HIGH" ? "border-l-destructive/70" :
              a.severity === "MEDIUM" ? "border-l-warning" : "border-l-info"
            }`}>
              <div className="flex items-start gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-full shrink-0 ${
                  a.severity === "CRITICAL" ? "bg-destructive text-destructive-foreground" :
                  a.severity === "HIGH" ? "bg-destructive/10 text-destructive" :
                  a.severity === "MEDIUM" ? "bg-warning/10 text-warning" : "bg-info/10 text-info"
                }`}>
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="font-semibold">{a.title}</h3>
                    <SeverityBadge severity={a.severity} />
                  </div>
                  <p className="text-sm text-muted-foreground">{a.description}</p>
                  <p className="text-xs text-muted-foreground mt-2">Issued {formatDate(a.created_at)}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Alerts;
