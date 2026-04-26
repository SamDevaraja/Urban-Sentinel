import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader, EmptyState } from "@/components/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, BellOff, Check } from "lucide-react";
import { mockNotifications } from "@/lib/mockData";
import { useAuth } from "@/context/AuthContext";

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
  const [items, setItems] = useState(mockNotifications);
  const unreadCount = items.filter((n) => !n.is_read).length;

  const markAllRead = () => setItems(items.map((n) => ({ ...n, is_read: true })));
  const markRead = (id: string) => setItems(items.map((n) => (n.id === id ? { ...n, is_read: true } : n)));

  return (
    <div className="max-w-3xl">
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

      {items.length === 0 ? (
        <EmptyState icon={BellOff} title="You're all caught up" description="New notifications will appear here." />
      ) : (
        <Card className="divide-y overflow-hidden">
          {items.map((n) => (
            <button
              key={n.id}
              onClick={() => { markRead(n.id); if (n.issue_id) navigate(`${basePath}/${n.issue_id}`); }}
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
