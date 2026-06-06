"use client";

import { useEffect, useState, useCallback } from "react";
import { GoogleMap, LoadScript, Marker } from "@react-google-maps/api";
import { api } from "@/lib/api";

interface MapData {
  city: string;
  landmarks: { id: string; name: string; type: string; coordinates: [number, number] }[];
  listings: {
    id: string;
    title: string;
    rent: number;
    coordinates: [number, number];
    locality?: string;
  }[];
  insight?: { avgPgRent: number; safetyScore: number };
}

const LANDMARK_COLORS: Record<string, string> = {
  metro: "#3B82F6",
  college: "#A855F7",
  it_park: "#C9A86A",
  hospital: "#EF4444",
  market: "#22C55E",
  office: "#F59E0B",
};

export function MapExplorer({ city }: { city: string }) {
  const [data, setData] = useState<MapData | null>(null);
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  useEffect(() => {
    if (!city) return;
    api<MapData>(`/remote/map?city=${encodeURIComponent(city)}`).then(setData);
  }, [city]);

  const center = useCallback(() => {
    if (data?.listings[0]) {
      const [lng, lat] = data.listings[0].coordinates;
      return { lat, lng };
    }
    if (data?.landmarks[0]) {
      const [lng, lat] = data.landmarks[0].coordinates;
      return { lat, lng };
    }
    return { lat: 28.6139, lng: 77.209 };
  }, [data]);

  if (!apiKey) {
    return (
      <p className="text-mist p-6 glass-panel rounded-2xl">
        Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to enable the map explorer.
      </p>
    );
  }

  if (!data) return <div className="h-[400px] bg-ink-soft rounded-2xl animate-pulse" />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 text-sm text-mist">
        <span>📍 {data.listings.length} rooms</span>
        <span>🗺 {data.landmarks.length} landmarks</span>
        {data.insight && (
          <>
            <span>Avg ₹{data.insight.avgPgRent}/mo</span>
            <span>Safety {data.insight.safetyScore}/10</span>
          </>
        )}
      </div>
      <div className="h-[min(60vh,520px)] rounded-2xl overflow-hidden border border-white/[0.06]">
        <LoadScript googleMapsApiKey={apiKey}>
          <GoogleMap
            mapContainerStyle={{ width: "100%", height: "100%" }}
            center={center()}
            zoom={12}
            options={{
              styles: darkMapStyle,
              disableDefaultUI: false,
              zoomControl: true,
            }}
          >
            {data.landmarks.map((l) => (
              <Marker
                key={l.id}
                position={{ lat: l.coordinates[1], lng: l.coordinates[0] }}
                title={`${l.name} (${l.type})`}
                icon={{
                  path: window.google?.maps?.SymbolPath?.CIRCLE ?? 0,
                  fillColor: LANDMARK_COLORS[l.type] ?? "#C9A86A",
                  fillOpacity: 1,
                  scale: 8,
                  strokeWeight: 1,
                  strokeColor: "#0B0F19",
                }}
              />
            ))}
            {data.listings.map((l) => (
              <Marker
                key={l.id}
                position={{ lat: l.coordinates[1], lng: l.coordinates[0] }}
                title={`${l.title} — ₹${l.rent}`}
              />
            ))}
          </GoogleMap>
        </LoadScript>
      </div>
      <div className="flex flex-wrap gap-3 text-xs">
        {Object.entries(LANDMARK_COLORS).map(([type, color]) => (
          <span key={type} className="flex items-center gap-1.5 text-mist capitalize">
            <span className="w-2 h-2 rounded-full" style={{ background: color }} />
            {type.replace("_", " ")}
          </span>
        ))}
      </div>
    </div>
  );
}

const darkMapStyle = [
  { elementType: "geometry", stylers: [{ color: "#151A24" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#7A8599" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0B0F19" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#1C2333" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#0B0F19" }] },
];
