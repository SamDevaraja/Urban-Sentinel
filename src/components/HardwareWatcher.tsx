import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { AlertTriangle, UserCheck, Wind } from "lucide-react";

export const HardwareWatcher = () => {
  const lastAlertTime = useRef<Record<string, number>>({});

  useEffect(() => {
    const checkSafety = async () => {
      const ip = localStorage.getItem("sentinel_ip") || "10.97.128.43";
      
      try {
        const response = await fetch(`http://${ip}/data`);
        const data = await response.json();
        const now = Date.now();

        // 20-second cooldown for faster testing
        const canAlert = (key: string, cooldown = 20000) => {
          if (!lastAlertTime.current[key] || now - lastAlertTime.current[key] > cooldown) {
            lastAlertTime.current[key] = now;
            return true;
          }
          return false;
        };

        // --- AQI / GAS ALERTS (INSTANT) ---
        if (data.air_quality_index > 130 && canAlert("aqi")) {
          toast.error("GAS WARNING", {
            icon: <AlertTriangle className="h-4 w-4" />,
            description: `High gas concentration detected (${Math.round(data.air_quality_index)} AQI)`,
            duration: 4000,
          });
        }

        // --- PROXIMITY ALERT (INSTANT) ---
        if (data.distance > 0 && data.distance < 25 && canAlert("proximity")) {
          toast("OBJECT DETECTED", {
            icon: <UserCheck className="h-4 w-4 text-primary" />,
            description: `Sentinel detected movement nearby (${Math.round(data.distance)}cm).`,
            duration: 3000,
          });
        }
      } catch (err) {
        // Hardware offline
      }
    };

    // Check every 1 second for instant reaction
    const interval = setInterval(checkSafety, 1000);
    return () => clearInterval(interval);
  }, []);

  return null;
};
