import { useEffect, useState } from "react";
import { PageHeader, EmptyState } from "@/components/PageHeader";
import { Card } from "@/components/ui/card";
import { SeverityBadge } from "@/components/StatusBadge";
import { Siren, AlertTriangle } from "lucide-react";
import type { Alert, AlertSeverity } from "@/lib/types";
import { supabase } from "@/lib/supabase";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

const Alerts = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [safeError, setSafeError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const normalizeSeverity = (severity: string | null | undefined): AlertSeverity => {
      const normalized = (severity ?? "").toUpperCase().trim();
      if (normalized === "CRITICAL" || normalized === "HIGH" || normalized === "MEDIUM" || normalized === "LOW") {
        return normalized;
      }
      return "MEDIUM";
    };

    const load = async () => {
      if (!supabase) {
        if (mounted) {
          setSafeError("Unable to load alerts right now.");
          setLoading(false);
        }
        return;
      }

      try {
        const { data, error } = await supabase
          .from("alerts")
          .select("*")
          .order("created_at", { ascending: false });
        if (!mounted) return;

        if (error) {
          setSafeError("Unable to load alerts right now.");
          return;
        }

        const mapped: Alert[] = (data ?? []).map((a: any) => ({
          id: String(a.id),
          title: String(a.title ?? "Alert"),
          severity: normalizeSeverity(a.severity),
          description: String(a.description ?? ""),
          created_at: String(a.created_at ?? new Date().toISOString()),
        }));
        setAlerts(mapped);
      } catch {
        if (mounted) {
          setSafeError("Unable to load alerts right now.");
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
  }, []);

  return (
    <div className="max-w-4xl">
      <PageHeader title="City Alerts" description="Critical updates and citywide warnings." />

      {loading ? (
        <EmptyState icon={Siren} title="Loading alerts" description="Please wait while we fetch city alerts." />
      ) : safeError ? (
        <EmptyState icon={Siren} title="Unable to load alerts" description={safeError} />
      ) : alerts.length === 0 ? (
        <EmptyState icon={Siren} title="No active alerts" description="When the city issues warnings, they'll appear here." />
      ) : (
        <div className="space-y-3">
          {alerts.map((a) => (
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
