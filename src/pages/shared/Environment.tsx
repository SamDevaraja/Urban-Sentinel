import { useEffect, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Card } from "@/components/ui/card";
import { Wind, Droplets, Sun, Thermometer, Activity } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { EnvironmentCurrent } from "@/lib/types";

const aqiInfo = (aqi: number) => {
  if (aqi <= 50) return { label: "Good", tone: "text-success", bg: "bg-success/10", advice: "Enjoy outdoor activities." };
  if (aqi <= 100) return { label: "Moderate", tone: "text-info", bg: "bg-info/10", advice: "Acceptable for most." };
  if (aqi <= 150) return { label: "Unhealthy (sensitive)", tone: "text-warning", bg: "bg-warning/10", advice: "Sensitive groups should reduce outdoor exertion." };
  if (aqi <= 200) return { label: "Poor", tone: "text-warning", bg: "bg-warning/10", advice: "Limit prolonged outdoor activity." };
  if (aqi <= 300) return { label: "Very Poor", tone: "text-destructive", bg: "bg-destructive/10", advice: "Avoid outdoor activity. Wear a mask." };
  return { label: "Hazardous", tone: "text-destructive", bg: "bg-destructive/10", advice: "Stay indoors." };
};

const Environment = () => {
  const [loading, setLoading] = useState(true);
  const [safeError, setSafeError] = useState<string | null>(null);
  const [env, setEnv] = useState<EnvironmentCurrent | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!supabase) {
        if (mounted) {
          setSafeError("Environment data is unavailable right now.");
          setLoading(false);
        }
        return;
      }
      try {
        const { data, error } = await supabase
          .from("environment_current")
          .select("*")
          .limit(1);
        if (!mounted) return;
        if (error) {
          setSafeError("Environment data is unavailable right now.");
          return;
        }
        const row = (data ?? [])[0] as any;
        if (!row) {
          setEnv(null);
          return;
        }
        setEnv({
          id: String(row.id ?? "env-latest"),
          air_quality_index: Number(row.air_quality_index ?? 0),
          temperature: Number(row.temperature ?? 0),
          humidity: Number(row.humidity ?? 0),
          wind_speed: Number(row.wind_speed ?? 0),
          uv_index: Number(row.uv_index ?? 0),
          status: String(row.status ?? "Unknown"),
          created_at: String(row.created_at ?? new Date().toISOString()),
        });
      } catch {
        if (mounted) setSafeError("Environment data is unavailable right now.");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="max-w-5xl space-y-6">
        <PageHeader title="Environment" description="Real-time city environmental conditions." />
        <Card className="p-6 text-sm text-muted-foreground">Loading environment data...</Card>
      </div>
    );
  }

  if (safeError) {
    return (
      <div className="max-w-5xl space-y-6">
        <PageHeader title="Environment" description="Real-time city environmental conditions." />
        <Card className="p-6 text-sm text-muted-foreground">{safeError}</Card>
      </div>
    );
  }

  if (!env) {
    return (
      <div className="max-w-5xl space-y-6">
        <PageHeader title="Environment" description="Real-time city environmental conditions." />
        <Card className="p-6 text-sm text-muted-foreground">No environment data available yet.</Card>
      </div>
    );
  }

  const aqi = aqiInfo(env.air_quality_index);

  const metrics = [
    { icon: Thermometer, label: "Temperature", value: `${env.temperature}°C`, color: "text-warning", bg: "bg-warning/10" },
    { icon: Droplets, label: "Humidity", value: `${env.humidity}%`, color: "text-info", bg: "bg-info/10" },
    { icon: Wind, label: "Wind Speed", value: `${env.wind_speed} km/h`, color: "text-foreground", bg: "bg-muted" },
    { icon: Sun, label: "UV Index", value: `${env.uv_index}`, color: "text-warning", bg: "bg-warning/10" },
  ];

  return (
    <div className="max-w-5xl space-y-6">
      <PageHeader title="Environment" description="Real-time city environmental conditions." />

      {/* AQI hero */}
      <Card className="p-6 sm:p-8 overflow-hidden relative">
        <div className="grid sm:grid-cols-2 gap-6 items-center">
          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <Activity className="h-4 w-4" /> Air Quality Index
            </div>
            <div className={`text-6xl font-bold ${aqi.tone}`}>{env.air_quality_index}</div>
            <div className={`inline-flex items-center mt-3 px-3 py-1 rounded-full text-sm font-medium ${aqi.bg} ${aqi.tone}`}>
              {aqi.label}
            </div>
            <p className="mt-3 text-sm text-muted-foreground max-w-sm">{aqi.advice}</p>
          </div>
          <div className="relative h-40 sm:h-48">
            <svg viewBox="0 0 200 100" className="w-full h-full">
              <path d="M10,90 Q100,10 190,90" stroke="hsl(var(--muted))" strokeWidth="8" fill="none" strokeLinecap="round" />
              <path
                d="M10,90 Q100,10 190,90"
                stroke="url(#aqi-grad)"
                strokeWidth="8"
                fill="none"
                strokeLinecap="round"
                strokeDasharray="220"
                strokeDashoffset={220 - Math.min(220, (env.air_quality_index / 300) * 220)}
              />
              <defs>
                <linearGradient id="aqi-grad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="hsl(var(--success))" />
                  <stop offset="50%" stopColor="hsl(var(--warning))" />
                  <stop offset="100%" stopColor="hsl(var(--destructive))" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-x-0 bottom-2 flex justify-between text-[10px] text-muted-foreground px-2">
              <span>0</span><span>100</span><span>200</span><span>300+</span>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {metrics.map((m) => (
          <Card key={m.label} className="p-5">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg mb-3 ${m.bg} ${m.color}`}>
              <m.icon className="h-5 w-5" />
            </div>
            <p className="text-sm text-muted-foreground">{m.label}</p>
            <p className="text-2xl font-bold mt-0.5">{m.value}</p>
          </Card>
        ))}
      </div>

      <p className="text-xs text-muted-foreground">
        Last updated {new Date(env.created_at).toLocaleString("en-IN")}
      </p>
    </div>
  );
};

export default Environment;
