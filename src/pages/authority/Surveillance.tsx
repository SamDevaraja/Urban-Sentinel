import { useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Camera, RefreshCw, Maximize2, Shield } from "lucide-react";

const Surveillance = () => {
  const [ip, setIp] = useState("10.97.128.240"); 
  const [streamUrl, setStreamUrl] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);

  const startStream = () => {
    // Clean the IP input (remove http:// and anything after the IP)
    let cleanIp = ip.replace(/^https?:\/\//, '').split(/[:/]/)[0].trim();
    
    // Standard ESP32-CAM stream port is 81
    setStreamUrl(`http://${cleanIp}:81/stream`);
    setIsStreaming(true);
  };

  const openControlPanel = () => {
    let cleanIp = ip.replace(/^https?:\/\//, '').split(/[:/]/)[0].trim();
    window.open(`http://${cleanIp}`, '_blank');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <PageHeader 
        title="Live Surveillance" 
        description="Real-time monitoring via Civic Sentinel IoT Cameras." 
      />

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="p-6 md:col-span-1 space-y-4">
          <div className="flex items-center gap-2 text-primary font-semibold">
            <Camera className="h-5 w-5" />
            <span>Camera Config</span>
          </div>
          
          <div className="space-y-2">
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">ESP32-CAM IP</label>
            <Input 
              value={ip} 
              onChange={(e) => setIp(e.target.value)} 
              placeholder="e.g. 10.97.128.240"
            />
          </div>

          <div className="space-y-2">
            <Button onClick={startStream} className="w-full bg-gradient-primary">
              {isStreaming ? "Refresh Stream" : "Connect Camera"}
            </Button>
            
            <Button variant="outline" onClick={openControlPanel} className="w-full text-xs h-8">
              Open Camera Settings
            </Button>
          </div>

          <div className="pt-4 border-t space-y-3">
            <div className="flex items-center gap-2 text-xs text-amber-500 font-medium">
              <RefreshCw className="h-3 w-3 animate-spin-slow" />
              <span>Connection Tips:</span>
            </div>
            <ul className="text-[10px] text-muted-foreground space-y-1 list-disc pl-4">
              <li>Close ALL other browser tabs showing the camera.</li>
              <li>In "Camera Settings", set Resolution to <b>QVGA</b>.</li>
              <li>Ensure you clicked <b>"Start Stream"</b> in settings first.</li>
            </ul>
          </div>
        </Card>

        <Card className="md:col-span-2 overflow-hidden bg-slate-950 relative aspect-video flex items-center justify-center border-none shadow-elevated">
          {isStreaming ? (
            <img 
              src={streamUrl} 
              alt="Live Stream" 
              className="w-full h-full object-contain"
              onError={() => {
                setIsStreaming(false);
                alert("Stream connection lost. Please ensure 'Start Stream' is active in camera settings and other tabs are closed.");
              }}
            />
          ) : (
            <div className="text-center space-y-3">
              <div className="h-16 w-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/10">
                <Camera className="h-8 w-8 text-white/20" />
              </div>
              <p className="text-slate-400 font-medium">No active camera feed</p>
              <p className="text-slate-500 text-sm max-w-xs mx-auto">
                Enter your device IP and ensure the camera stream is initialized.
              </p>
            </div>
          )}
          
          {isStreaming && (
            <div className="absolute top-4 right-4 flex gap-2">
              <button onClick={startStream} className="h-8 w-8 rounded-lg bg-black/40 backdrop-blur text-white flex items-center justify-center hover:bg-black/60 transition-colors">
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          )}
          
          <div className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/40 backdrop-blur text-[10px] font-bold text-white uppercase tracking-widest border border-white/10">
            <span className={`h-2 w-2 rounded-full ${isStreaming ? "bg-red-500 animate-pulse" : "bg-slate-500"}`} />
            {isStreaming ? "Live Feed" : "Offline"}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4 flex items-center gap-4 bg-accent/30 border-accent">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-semibold text-sm">Automated Alerts</h4>
            <p className="text-xs text-muted-foreground">Motion detection will trigger an instant notification.</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-4 bg-accent/30 border-accent">
          <div className="h-10 w-10 rounded-full bg-info/10 flex items-center justify-center text-info">
            <RefreshCw className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-semibold text-sm">Sync with Sensors</h4>
            <p className="text-xs text-muted-foreground">Camera activates when environmental thresholds are breached.</p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Surveillance;
