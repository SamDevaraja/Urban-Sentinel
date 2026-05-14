import { useEffect, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Droplets, Thermometer, Activity, Zap } from "lucide-react";
import type { EnvironmentCurrent } from "@/lib/types";

const aqiInfo = (aqi: number) => {
  if (aqi <= 50) return { label: "Excellent", tone: "text-success", bg: "bg-success/10", advice: "Air is fresh and clean." };
  if (aqi <= 100) return { label: "Moderate", tone: "text-info", bg: "bg-info/10", advice: "Air quality is acceptable." };
  if (aqi <= 150) return { label: "Unhealthy (sensitive)", tone: "text-warning", bg: "bg-warning/10", advice: "Avoid long outdoor exposure." };
  return { label: "Hazardous", tone: "text-destructive", bg: "bg-destructive/10", advice: "Stay indoors. Wear a mask." };
};

const Environment = () => {
  const [ip, setIp] = useState(localStorage.getItem("sentinel_ip") || "10.97.128.43");
  const [env, setEnv] = useState<EnvironmentCurrent | null>(null);

  useEffect(() => {
    localStorage.setItem("sentinel_ip", ip);
  }, [ip]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`http://${ip}/data`);
        const data = await response.json();
        setEnv({
          id: "local",
          air_quality_index: Math.round(data.air_quality_index),
          temperature: data.temperature,
          humidity: data.humidity,
          wind_speed: 0, 
          uv_index: 0,      
          distance: data.distance,
          status: data.status,
          created_at: new Date().toISOString(),
        });
      } catch (err) {
        // Silent retry
      }
    };
    fetchData();
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, [ip]);

  const aqi = aqiInfo(env?.air_quality_index || 0);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader title="Sentinel Live" description="Real-time environmental monitoring via Direct P2P" />
        <div className="flex items-center gap-2 bg-primary/5 p-1 px-3 rounded-full border border-primary/10">
          <Zap className="h-3 w-3 text-primary animate-pulse" />
          <span className="text-[10px] font-bold uppercase text-primary/70">Hardware IP:</span>
          <Input 
            value={ip} 
            onChange={(e) => setIp(e.target.value)} 
            className="w-32 h-7 text-xs bg-transparent border-none focus-visible:ring-0 px-1 font-mono"
          />
        </div>
      </div>

      {!env ? (
        <Card className="p-20 text-center animate-pulse">
          <Activity className="h-10 w-10 text-muted/20 mx-auto mb-4" />
          <p className="text-muted-foreground text-sm font-medium">Connecting to Hardware...</p>
        </Card>
      ) : (
        <>
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main AQI Card */}
            <Card className="lg:col-span-2 p-8 relative overflow-hidden bg-gradient-to-br from-card to-muted/20">
              <div className="relative z-10">
                <p className="text-sm font-medium text-muted-foreground mb-1 flex items-center gap-2">
                  <Activity className="h-4 w-4" /> Air Quality Index
                </p>
                <div className={`text-7xl font-bold tracking-tighter ${aqi.tone}`}>
                  {env.air_quality_index}
                </div>
                <div className={`inline-flex items-center mt-4 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${aqi.bg} ${aqi.tone}`}>
                  {aqi.label}
                </div>
                <p className="mt-4 text-sm text-muted-foreground/80 max-w-sm leading-relaxed">
                  {aqi.advice}
                </p>
              </div>
              <div className="absolute top-1/2 -right-20 -translate-y-1/2 opacity-10">
                <Activity className={`h-64 w-64 ${aqi.tone}`} />
              </div>
            </Card>

            {/* Quick Stats Column */}
            <div className="space-y-4">
              <Card className="p-6 flex items-center gap-4 hover:bg-muted/30 transition-colors">
                <div className="h-12 w-12 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-500">
                  <Thermometer className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase">Temperature</p>
                  <p className="text-2xl font-bold">{env.temperature.toFixed(1)}°C</p>
                </div>
              </Card>

              <Card className="p-6 flex items-center gap-4 hover:bg-muted/30 transition-colors">
                <div className="h-12 w-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                  <Droplets className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase">Humidity</p>
                  <p className="text-2xl font-bold">{env.humidity.toFixed(1)}%</p>
                </div>
              </Card>

              <Card className="p-6 flex items-center gap-4 hover:bg-muted/30 transition-colors">
                <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                  <Zap className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase">Proximity</p>
                  <p className="text-2xl font-bold">{Math.round(env.distance)} cm</p>
                </div>
              </Card>
            </div>
          </div>

          <div className="flex items-center justify-between px-2">
            <p className="text-[10px] text-muted-foreground font-mono flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
              LIVE STREAM FROM {ip}
            </p>
            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest opacity-50">
              Urban Sentinel v2.0
            </p>
          </div>
        </>
      )}
    </div>
  );
};

export default Environment;
