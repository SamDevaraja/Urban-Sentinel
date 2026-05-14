import { useEffect, useState, useRef } from "react";
import { PageHeader, EmptyState } from "@/components/PageHeader";
import { Card } from "@/components/ui/card";
import { SeverityBadge } from "@/components/StatusBadge";
import { Siren, AlertTriangle, Zap, Wifi, WifiOff } from "lucide-react";
import type { Alert } from "@/lib/types";
import { toast } from "sonner";

const Alerts = () => {
  const [hardwareAlerts, setHardwareAlerts] = useState<Alert[]>([]);
  const [status, setStatus] = useState<"connecting" | "online" | "offline">("connecting");
  const ip = localStorage.getItem("sentinel_ip") || "10.97.128.43";
  const lastAlertTime = useRef<Record<string, number>>({});

  useEffect(() => {
    const checkSafety = async () => {
      try {
        const response = await fetch(`http://${ip}/data`, { mode: 'cors' });
        const data = await response.json();
        setStatus("online");
        
        const now = Date.now();
        const newAlerts: Alert[] = [];

        const canAlert = (key: string, cooldown = 15000) => {
          if (!lastAlertTime.current[key] || now - lastAlertTime.current[key] > cooldown) {
            lastAlertTime.current[key] = now;
            return true;
          }
          return false;
        };

        // EXTREMELY SENSITIVE FOR TESTING
        if (data.air_quality_index > 100 && canAlert("gas")) {
          const a = {
            id: "gas-" + now,
            title: "Air Quality Alert",
            severity: "HIGH" as const,
            description: `Sensor detected high gas levels (${Math.round(data.air_quality_index)} AQI).`,
            created_at: new Date().toISOString()
          };
          newAlerts.push(a);
          toast.warning("Hardware Alert: High Gas!");
        }

        if (data.distance > 0 && data.distance < 40 && canAlert("proximity")) {
          const a = {
            id: "dist-" + now,
            title: "Proximity Alert",
            severity: "MEDIUM" as const,
            description: `Object detected near sensor (${Math.round(data.distance)} cm).`,
            created_at: new Date().toISOString()
          };
          newAlerts.push(a);
          toast("Hardware Alert: Object Detected!");
        }

        if (newAlerts.length > 0) {
          setHardwareAlerts(prev => [...newAlerts, ...prev].slice(0, 10));
        }
      } catch (err) {
        setStatus("offline");
      }
    };

    const interval = setInterval(checkSafety, 1000);
    return () => clearInterval(interval);
  }, [ip]);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <PageHeader title="Sentinel Alerts" description="Hardware-linked security warnings." />
        <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${
          status === "online" ? "bg-success/10 border-success/20 text-success" : 
          status === "offline" ? "bg-destructive/10 border-destructive/20 text-destructive" : 
          "bg-muted border-border text-muted-foreground"
        }`}>
          {status === "online" ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
          Hardware: {status}
        </div>
      </div>

      {hardwareAlerts.length === 0 ? (
        <EmptyState 
          icon={Zap} 
          title="All Systems Clear" 
          description={status === "online" ? "Connected to Sentinel. Monitoring live data..." : "Checking hardware connection..."} 
        />
      ) : (
        <div className="grid gap-4">
          {hardwareAlerts.map((a) => (
            <Card key={a.id} className="p-5 border-l-4 border-l-primary bg-primary/5 animate-in fade-in slide-in-from-top-2">
              <div className="flex items-start gap-4">
                <div className="h-10 w-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary shrink-0">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold">{a.title}</h3>
                    <SeverityBadge severity={a.severity} />
                  </div>
                  <p className="text-sm text-muted-foreground">{a.description}</p>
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
