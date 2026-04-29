import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  FilePlus2, ListChecks, Map, Bell, Wind, Landmark, AlertTriangle, ArrowRight,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { StatusBadge, SeverityBadge } from "@/components/StatusBadge";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Alert, AlertSeverity, CivicIssue, Notification } from "@/lib/types";

const quickCards = [
  { title: "Report Issue", description: "Log a new civic concern", icon: FilePlus2, to: "/report", color: "from-primary to-primary-glow" },
  { title: "My Reports", description: "Track your submissions", icon: ListChecks, to: "/my-reports" },
  { title: "City Map", description: "View issues geographically", icon: Map, to: "/map" },
  { title: "Notifications", description: "Updates on your reports", icon: Bell, to: "/notifications" },
  { title: "Environment", description: "Real-time city conditions", icon: Wind, to: "/environment" },
  { title: "Schemes", description: "Govt benefits & schemes", icon: Landmark, to: "/schemes" },
];

const CitizenDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [safeError, setSafeError] = useState<string | null>(null);
  const [myIssues, setMyIssues] = useState<CivicIssue[]>([]);
  const [recentAlert, setRecentAlert] = useState<Alert | null>(null);
  const [unread, setUnread] = useState(0);
  const [env, setEnv] = useState({ aqi: null as number | null, temp: null as number | null, humidity: null as number | null, wind: null as number | null, uv: null as number | null });

  const firstName = useMemo(() => user?.full_name?.split(" ")[0] ?? "Citizen", [user?.full_name]);

  useEffect(() => {
    let mounted = true;

    const fallbackImage =
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3E%3Crect width='100%25' height='100%25' fill='%23e2e8f0'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' fill='%2364758b' font-size='24' dy='.3em'%3EIssue%3C/text%3E%3C/svg%3E";

    const normalizeStatus = (status: string | null | undefined): CivicIssue["status"] => {
      const normalized = (status ?? "").toUpperCase().replace(/\s+/g, "_");
      if (normalized === "IN_PROGRESS" || normalized === "RESOLVED" || normalized === "REPORTED") {
        return normalized;
      }
      return "REPORTED";
    };

    const normalizePriority = (priority: string | null | undefined): CivicIssue["priority"] => {
      const normalized = (priority ?? "").toUpperCase();
      if (normalized === "HIGH" || normalized === "MEDIUM" || normalized === "LOW") return normalized;
      return "MEDIUM";
    };

    const normalizeSeverity = (severity: string | null | undefined): AlertSeverity => {
      const normalized = (severity ?? "").toUpperCase();
      if (normalized === "CRITICAL" || normalized === "HIGH" || normalized === "MEDIUM" || normalized === "LOW") {
        return normalized;
      }
      return "MEDIUM";
    };

    const load = async () => {
      if (!supabase || !user?.id) {
        if (mounted) {
          setLoading(false);
          setSafeError("Unable to load dashboard data right now.");
        }
        return;
      }

      try {
        const fetchIssues = async () => {
          const civicRes = await supabase
            .from("civic_issues")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });
          if (!civicRes.error) return civicRes;
          return supabase
            .from("reports")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });
        };

        const fetchEnvironment = async () => {
          const currentRes = await supabase
            .from("environment_current")
            .select("*")
            .limit(1);
          return currentRes;
        };

        const [issuesSet, alertsSet, notifSet, envSet] = await Promise.allSettled([
          fetchIssues(),
          supabase.from("alerts").select("*").order("created_at", { ascending: false }).limit(1),
          supabase
            .from("notifications")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false }),
          fetchEnvironment(),
        ]);

        if (!mounted) return;
        const issuesRes = issuesSet.status === "fulfilled" ? issuesSet.value : { data: [], error: new Error("issues") };
        const alertsRes = alertsSet.status === "fulfilled" ? alertsSet.value : { data: [], error: new Error("alerts") };
        const notifRes = notifSet.status === "fulfilled" ? notifSet.value : { data: [], error: new Error("notifications") };
        const envRes = envSet.status === "fulfilled" ? envSet.value : { data: [], error: new Error("environment") };

        const mappedIssues: CivicIssue[] = (issuesRes.data ?? []).map((row: any) => ({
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

        const firstAlert = (alertsRes.data ?? [])[0] as any;
        const mappedAlert: Alert | null = firstAlert
          ? {
              id: String(firstAlert.id),
              title: String(firstAlert.title ?? "Alert"),
              severity: normalizeSeverity(firstAlert.severity),
              description: String(firstAlert.description ?? ""),
              created_at: String(firstAlert.created_at ?? new Date().toISOString()),
            }
          : null;

        const mappedNotifications: Notification[] = (notifRes.data ?? []).map((row: any) => ({
          id: String(row.id),
          user_id: String(row.user_id ?? user.id),
          issue_id: row.issue_id == null ? null : String(row.issue_id),
          title: String(row.title ?? "Notification"),
          message: String(row.message ?? ""),
          is_read: Boolean(row.is_read ?? row.read ?? false),
          created_at: String(row.created_at ?? new Date().toISOString()),
        }));

        const envRow = (envRes.data ?? [])[0] as any;
        setEnv({
          aqi: envRow?.air_quality_index == null ? null : Number(envRow.air_quality_index),
          temp: envRow?.temperature == null ? null : Number(envRow.temperature),
          humidity: envRow?.humidity == null ? null : Number(envRow.humidity),
          wind: envRow?.wind_speed == null ? null : Number(envRow.wind_speed),
          uv: envRow?.uv_index == null ? null : Number(envRow.uv_index),
        });
        setMyIssues(mappedIssues);
        setRecentAlert(mappedAlert);
        setUnread(mappedNotifications.filter((n) => !n.is_read).length);
        const allSectionsFailed =
          Boolean((issuesRes as any).error) &&
          Boolean((alertsRes as any).error) &&
          Boolean((notifRes as any).error) &&
          Boolean((envRes as any).error);
        setSafeError(allSectionsFailed ? "Unable to load dashboard data right now." : null);
      } catch {
        if (mounted) {
          setSafeError("Some dashboard sections could not be loaded.");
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

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Welcome */}
      <div className="rounded-2xl bg-gradient-hero p-6 sm:p-8 text-primary-foreground shadow-elevated">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-sm text-primary-foreground/80">
              {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold mt-1">
              Welcome back, {firstName} 👋
            </h1>
            <p className="mt-2 text-primary-foreground/85 max-w-lg">
              Your voice shapes the city. {myIssues.length} active reports · {unread} new updates.
            </p>
          </div>
          <Button asChild size="lg" variant="secondary" className="text-primary font-semibold">
            <Link to="/report"><FilePlus2 className="mr-2 h-4 w-4" /> Report an issue</Link>
          </Button>
        </div>
      </div>

      {/* Alert banner */}
      {recentAlert && (
        <Link to="/alerts">
          <Card className="p-4 border-l-4 border-l-warning hover:shadow-card transition-shadow">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-warning/10 shrink-0">
                <AlertTriangle className="h-5 w-5 text-warning" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold">{recentAlert.title}</h3>
                  <SeverityBadge severity={recentAlert.severity} />
                </div>
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{recentAlert.description}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 mt-1" />
            </div>
          </Card>
        </Link>
      )}

      {loading && (
        <Card className="p-4 text-sm text-muted-foreground">Loading dashboard data...</Card>
      )}
      {!loading && safeError && (
        <Card className="p-4 text-sm text-muted-foreground">{safeError}</Card>
      )}

      {/* Environment glance */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: "AQI", value: env.aqi ?? "—", suffix: "", tone: "text-warning" },
          { label: "Temp", value: env.temp ?? "—", suffix: "°C", tone: "text-foreground" },
          { label: "Humidity", value: env.humidity ?? "—", suffix: "%", tone: "text-info" },
          { label: "Wind", value: env.wind ?? "—", suffix: " km/h", tone: "text-foreground" },
          { label: "UV", value: env.uv ?? "—", suffix: "", tone: "text-warning" },
        ].map((s) => (
          <Card key={s.label} className="p-3">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className={`text-xl font-bold mt-0.5 ${s.tone}`}>{s.value}<span className="text-sm font-normal text-muted-foreground">{s.suffix}</span></p>
          </Card>
        ))}
      </div>

      {/* Quick cards */}
      <div>
        <h2 className="text-lg font-semibold mb-3">Quick actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {quickCards.map((c) => (
            <Link key={c.title} to={c.to}>
              <Card className="p-5 hover:shadow-elevated transition-all hover:-translate-y-0.5 group h-full">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl mb-3 ${c.color ? `bg-gradient-to-br ${c.color} text-primary-foreground` : "bg-accent text-accent-foreground"}`}>
                  <c.icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold group-hover:text-primary transition-colors">{c.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{c.description}</p>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent reports */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Your recent reports</h2>
          <Button asChild variant="ghost" size="sm"><Link to="/my-reports">View all <ArrowRight className="ml-1 h-3 w-3" /></Link></Button>
        </div>
        <Card className="divide-y">
          {myIssues.slice(0, 4).map((issue) => (
            <Link key={issue.id} to={`/issues/${issue.id}`} className="flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors">
              <img src={issue.image_url} alt="" className="h-12 w-12 rounded-md object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{issue.title}</p>
                <p className="text-xs text-muted-foreground truncate">{issue.location}</p>
              </div>
              <StatusBadge status={issue.status} />
            </Link>
          ))}
          {myIssues.length === 0 && (
            <p className="p-6 text-center text-sm text-muted-foreground">No reports yet.</p>
          )}
        </Card>
      </div>
    </div>
  );
};

export default CitizenDashboard;
