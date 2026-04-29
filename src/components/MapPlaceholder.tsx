import { Card } from "@/components/ui/card";
import type { CivicIssue } from "@/lib/types";
import { useEffect, useMemo } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";

const statusDot: Record<CivicIssue["status"], string> = {
  REPORTED: "#ef4444",
  IN_PROGRESS: "#f59e0b",
  RESOLVED: "#22c55e",
};

const markerIcon = (color: string) =>
  L.divIcon({
    className: "custom-status-marker",
    html: `<span style="display:block;width:16px;height:16px;border-radius:9999px;background:${color};border:2px solid #ffffff;box-shadow:0 1px 4px rgba(0,0,0,0.35);"></span>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -8],
  });

const FitBounds = ({ issues }: { issues: CivicIssue[] }) => {
  const map = useMap();
  useEffect(() => {
    if (issues.length <= 1) return;
    const bounds = L.latLngBounds(issues.map((issue) => [issue.latitude, issue.longitude] as [number, number]));
    map.fitBounds(bounds, { padding: [32, 32], maxZoom: 15 });
  }, [issues, map]);
  return null;
};

export const MapPlaceholder = ({
  issues, basePath = "/issues", height = "h-[500px]", interactive = true,
}: {
  issues: CivicIssue[];
  basePath?: string;
  height?: string;
  interactive?: boolean;
}) => {
  const validIssues = useMemo(
    () =>
      issues.filter(
        (issue) =>
          typeof issue.latitude === "number" &&
          typeof issue.longitude === "number" &&
          !Number.isNaN(issue.latitude) &&
          !Number.isNaN(issue.longitude) &&
          issue.latitude !== 0 &&
          issue.longitude !== 0
      ),
    [issues]
  );
  const firstIssue = validIssues[0];
  const mapZoom = interactive ? 13 : 16;

  return (
    <Card className={`relative ${height} overflow-hidden border`}>
      {validIssues.length > 0 ? (
        <MapContainer
          center={[firstIssue.latitude, firstIssue.longitude]}
          zoom={mapZoom}
          className="h-full w-full"
          scrollWheelZoom={interactive}
          dragging={interactive}
          doubleClickZoom={interactive}
          touchZoom={interactive}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; OpenStreetMap contributors &copy; CARTO'
          />
          {interactive && validIssues.length > 1 && <FitBounds issues={validIssues} />}
          {validIssues.map((issue) => (
            <Marker
              key={issue.id}
              position={[issue.latitude, issue.longitude]}
              icon={markerIcon(statusDot[issue.status])}
            >
              <Popup>
                <div className="space-y-1">
                  <p className="font-medium text-sm">{issue.title}</p>
                  <p className="text-xs">Status: {issue.status.replace("_", " ")}</p>
                  <p className="text-xs text-muted-foreground">{issue.location || "Location unavailable"}</p>
                  {interactive && (
                    <a href={`${basePath}/${issue.id}`} className="text-xs text-blue-600 underline">
                      View Details
                    </a>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-muted/40">
          <p className="text-sm text-muted-foreground">Location unavailable</p>
        </div>
      )}

      <div className="absolute bottom-3 left-3 rounded-md bg-background/90 backdrop-blur px-3 py-2 text-xs shadow-card border">
        <div className="font-medium mb-1">Map preview</div>
        <div className="text-muted-foreground text-[11px]">
          {validIssues.length > 0 ? "OpenStreetMap + CARTO tiles" : "Location unavailable"}
        </div>
      </div>
    </Card>
  );
};
