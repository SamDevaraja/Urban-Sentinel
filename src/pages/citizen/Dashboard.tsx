import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  FilePlus2, ListChecks, Map, Bell, Wind, Landmark, AlertTriangle, ArrowRight,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { mockAlerts, mockEnvironment, mockIssues, mockNotifications } from "@/lib/mockData";
import { StatusBadge, SeverityBadge } from "@/components/StatusBadge";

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
  const myIssues = mockIssues.filter((i) => i.user_id === (user?.id ?? "u1"));
  const recentAlert = mockAlerts[0];
  const unread = mockNotifications.filter((n) => !n.is_read).length;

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
              Welcome back, {user?.full_name.split(" ")[0]} 👋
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

      {/* Environment glance */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: "AQI", value: mockEnvironment.air_quality_index, suffix: "", tone: "text-warning" },
          { label: "Temp", value: mockEnvironment.temperature, suffix: "°C", tone: "text-foreground" },
          { label: "Humidity", value: mockEnvironment.humidity, suffix: "%", tone: "text-info" },
          { label: "Wind", value: mockEnvironment.wind_speed, suffix: " km/h", tone: "text-foreground" },
          { label: "UV", value: mockEnvironment.uv_index, suffix: "", tone: "text-warning" },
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
