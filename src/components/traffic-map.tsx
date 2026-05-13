import { useEffect, useState, type ReactNode } from "react";
import { MapContainer, TileLayer, CircleMarker, Tooltip, Polyline, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { severityColor } from "@/components/severity-badge";

function MapView({
  center,
  zoom,
  bbox,
}: {
  center: [number, number];
  zoom: number;
  bbox?: [number, number, number, number] | null;
}) {
  const map = useMap();
  useEffect(() => {
    if (bbox) {
      const [minLat, maxLat, minLng, maxLng] = bbox;
      map.flyToBounds(
        [
          [minLat, minLng],
          [maxLat, maxLng],
        ],
        { duration: 0.8, padding: [40, 40], maxZoom: 14 },
      );
    } else {
      map.flyTo(center, zoom, { duration: 0.8 });
    }
  }, [map, center[0], center[1], zoom, bbox?.[0], bbox?.[1], bbox?.[2], bbox?.[3]]);
  return null;
}

export type Hotspot = {
  id: string;
  lat: number;
  lng: number;
  location: string;
  severity: string;
  type: string;
};

type Props = {
  hotspots: Hotspot[];
  greenWavePath?: [number, number][] | null;
  emergencyPath?: [number, number][] | null;
  center?: [number, number];
  zoom?: number;
  bbox?: [number, number, number, number] | null;
  className?: string;
  /** Optional Leaflet child layers (e.g. ST-GNN graph overlay) */
  children?: ReactNode;
};

export function TrafficMap({
  hotspots,
  greenWavePath = null,
  emergencyPath = null,
  center = [28.6139, 77.209],
  zoom = 11,
  bbox = null,
  className,
  children,
}: Props) {
  // react-leaflet needs window — mount only on client
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className={className} style={{ background: "oklch(0.10 0.015 250)" }} />;

  return (
    <div className={className}>
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom
        style={{ height: "100%", width: "100%" }}
        zoomControl
      >
        <TileLayer
          attribution='&copy; OpenStreetMap, &copy; CARTO'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        <MapView center={center} zoom={zoom} bbox={bbox} />

        {/* ST-GNN graph or other custom layers */}
        {children}

        {hotspots.map((h) => {
          const color = severityColor(h.severity);
          const isHot = h.severity === "critical" || h.severity === "high";
          return (
            <CircleMarker
              key={h.id}
              center={[h.lat, h.lng]}
              radius={9}
              pathOptions={{
                color,
                fillColor: color,
                fillOpacity: 0.55,
                weight: 2,
                className: isHot ? "detect-core" : undefined,
              }}
            >
              <Tooltip direction="top" offset={[0, -8]} opacity={1}>
                <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11 }}>
                  <div style={{ fontWeight: 700 }}>{h.location}</div>
                  <div style={{ opacity: 0.7, textTransform: "uppercase", letterSpacing: 1 }}>
                    {h.type} · {h.severity}
                  </div>
                </div>
              </Tooltip>
            </CircleMarker>
          );
        })}
        {/* Expanding "AI detection" halos for high-severity hotspots */}
        {hotspots
          .filter((h) => h.severity === "critical" || h.severity === "high")
          .map((h) => {
            const color = severityColor(h.severity);
            return (
              <CircleMarker
                key={`halo-${h.id}`}
                center={[h.lat, h.lng]}
                radius={11}
                interactive={false}
                pathOptions={{
                  color,
                  fillColor: color,
                  fillOpacity: 0.25,
                  weight: 1.5,
                  className:
                    h.severity === "critical" ? "detect-halo" : "detect-halo detect-halo--slow",
                }}
              />
            );
          })}
        {greenWavePath && greenWavePath.length > 1 ? (
          <Polyline
            positions={greenWavePath}
            pathOptions={{
              color: "oklch(0.78 0.16 160)",
              weight: 5,
              opacity: 0.85,
              dashArray: "6 8",
            }}
          />
        ) : null}
        {emergencyPath && emergencyPath.length > 1 ? (
          <>
            {/* Outer glow */}
            <Polyline
              positions={emergencyPath}
              interactive={false}
              pathOptions={{
                color: "oklch(0.82 0.16 200)",
                weight: 14,
                opacity: 0.25,
                lineCap: "round",
              }}
            />
            {/* Bright cyan core */}
            <Polyline
              positions={emergencyPath}
              pathOptions={{
                color: "oklch(0.92 0.18 200)",
                weight: 5,
                opacity: 1,
                lineCap: "round",
                className: "emergency-route",
              }}
            />
            {/* Destination marker */}
            <CircleMarker
              center={emergencyPath[emergencyPath.length - 1]}
              radius={10}
              pathOptions={{
                color: "oklch(0.92 0.18 200)",
                fillColor: "oklch(0.92 0.18 200)",
                fillOpacity: 0.9,
                weight: 3,
                className: "detect-core",
              }}
            />
          </>
        ) : null}
      </MapContainer>
    </div>
  );
}
