import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader, EmptyState } from "@/components/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, BellOff, Check } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import type { Notification } from "@/lib/types";

const formatRelative = (iso: string) => {
  const diff = Date.now() - +new Date(iso);
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
};

const Notifications = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const basePath = user?.role === "AUTHORITY" ? "/authority/issues" : "/issues";
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [safeError, setSafeError] = useState<string | null>(null);
  const unreadCount = items.filter((n) => !n.is_read).length;
  const userId = useMemo(() => user?.id ?? null, [user?.id]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!supabase || !userId) {
        if (mounted) {
          setSafeError("Unable to load notifications right now.");
          setLoading(false);
        }
        return;
      }
      try {
        const { data, error } = await supabase
          .from("notifications")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false });
        if (!mounted) return;
        if (error) {
          setSafeError("Unable to load notifications right now.");
          return;
        }
        const mapped: Notification[] = (data ?? []).map((row: any) => ({
          id: String(row.id),
          user_id: String(row.user_id ?? userId),
          issue_id: row.issue_id == null ? null : String(row.issue_id),
          title: String(row.title ?? "Notification"),
          message: String(row.message ?? ""),
          is_read: Boolean(row.is_read ?? row.read ?? false),
          created_at: String(row.created_at ?? new Date().toISOString()),
        }));
        setItems(mapped);
      } catch {
        if (mounted) setSafeError("Unable to load notifications right now.");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [userId]);

  const markAllRead = async () => {
    setItems(items.map((n) => ({ ...n, is_read: true })));
    if (supabase && userId) {
      await supabase.from("notifications").update({ is_read: true }).eq("user_id", userId).eq("is_read", false);
    }
  };

  const markRead = async (id: string) => {
    setItems(items.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    if (supabase) {
      await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader
        title="Notifications"
        description={`${unreadCount} unread of ${items.length}`}
        actions={
          unreadCount > 0 ? (
            <Button variant="outline" size="sm" onClick={markAllRead}>
              <Check className="h-4 w-4 mr-1.5" /> Mark all as read
            </Button>
          ) : undefined
        }
      />

      {loading ? (
        <EmptyState icon={Bell} title="Loading notifications" description="Please wait while we fetch updates." />
      ) : safeError ? (
        <EmptyState icon={BellOff} title="Unable to load notifications" description={safeError} />
      ) : items.length === 0 ? (
        <EmptyState icon={BellOff} title="You're all caught up" description="New notifications will appear here." />
      ) : (
        <Card className="divide-y overflow-hidden">
          {items.map((n) => (
            <button
              key={n.id}
              onClick={async () => { await markRead(n.id); if (n.issue_id) navigate(`${basePath}/${n.issue_id}`); }}
              className={`flex items-start gap-3 p-4 w-full text-left hover:bg-muted/50 transition-colors ${!n.is_read ? "bg-accent/30" : ""}`}
            >
              <div className={`flex h-9 w-9 items-center justify-center rounded-full shrink-0 ${
                !n.is_read ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}>
                <Bell className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className={`text-sm ${!n.is_read ? "font-semibold" : "font-medium"}`}>{n.title}</p>
                  <span className="text-xs text-muted-foreground shrink-0">{formatRelative(n.created_at)}</span>
                </div>
                <p className="text-sm text-muted-foreground mt-0.5">{n.message}</p>
              </div>
              {!n.is_read && <span className="h-2 w-2 rounded-full bg-primary mt-2 shrink-0" />}
            </button>
          ))}
        </Card>
      )}
    </div>
  );
};

export default Notifications;
