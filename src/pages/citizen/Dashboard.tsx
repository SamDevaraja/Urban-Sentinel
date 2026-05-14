import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  FilePlus2, ListChecks, Map, Bell, Wind, Landmark, AlertTriangle, ArrowRight, Thermometer, Droplets, Zap, UserCheck
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { StatusBadge } from "@/components/StatusBadge";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { CivicIssue, Notification } from "@/lib/types";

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
  const [myIssues, setMyIssues] = useState<CivicIssue[]>([]);
  const [unread, setUnread] = useState(0);
  const [hwData, setHwData] = useState({ aqi: 0, temp: 0, humidity: 0, distance: 0 });
  const ip = localStorage.getItem("sentinel_ip") || "10.97.128.43";

  const firstName = useMemo(() => user?.full_name?.split(" ")[0] ?? "Citizen", [user?.full_name]);

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      if (!supabase || !user?.id) return;
      try {
        const { data: issues } = await supabase.from("civic_issues").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
        const { data: notifs } = await supabase.from("notifications").select("*").eq("user_id", user.id);
        
        if (mounted) {
          if (issues) setMyIssues(issues as any);
          if (notifs) setUnread(notifs.filter(n => !n.is_read).length);
        }
      } catch (err) { /* silent */ } finally { if (mounted) setLoading(false); }
    };

    const fetchHw = async () => {
      try {
        const res = await fetch(`http://${ip}/data`);
        const data = await res.json();
        if (mounted) {
          setHwData({
            aqi: data.air_quality_index || 0,
            temp: data.temperature || 0,
            humidity: data.humidity || 0,
            distance: data.distance || 0
          });
        }
      } catch (err) { /* silent */ }
    };

    void loadData();
    const hwInterval = setInterval(fetchHw, 3000);
    return () => { mounted = false; clearInterval(hwInterval); };
  }, [user?.id, ip]);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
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
              Urban Sentinel is monitoring your area. {unread} new updates for you.
            </p>
          </div>
          <Button asChild size="lg" variant="secondary" className="text-primary font-semibold shadow-xl">
            <Link to="/report"><FilePlus2 className="mr-2 h-4 w-4" /> Report an issue</Link>
          </Button>
        </div>
      </div>

      {/* Real-time Hardware Glance */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 border-l-4 border-l-primary flex items-center gap-4 bg-primary/5">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">AQI Index</p>
            <p className="text-xl font-bold">{Math.round(hwData.aqi)}</p>
          </div>
        </Card>
        
        <Card className="p-4 border-l-4 border-l-orange-500 flex items-center gap-4 bg-orange-500/5">
          <div className="h-10 w-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500">
            <Thermometer className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Temperature</p>
            <p className="text-xl font-bold">{hwData.temp}°C</p>
          </div>
        </Card>

        <Card className="p-4 border-l-4 border-l-info flex items-center gap-4 bg-info/5">
          <div className="h-10 w-10 rounded-xl bg-info/10 flex items-center justify-center text-info">
            <Droplets className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Humidity</p>
            <p className="text-xl font-bold">{hwData.humidity}%</p>
          </div>
        </Card>

        <Card className="p-4 border-l-4 border-l-purple-500 flex items-center gap-4 bg-purple-500/5">
          <div className="h-10 w-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Proximity</p>
            <p className="text-xl font-bold">{Math.round(hwData.distance)} cm</p>
          </div>
        </Card>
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
