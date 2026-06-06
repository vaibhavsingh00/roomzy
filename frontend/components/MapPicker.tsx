"use client";

import { GoogleMap, LoadScript, Marker } from "@react-google-maps/api";
import { useState } from "react";

const containerStyle = { width: "100%", height: "300px" };

interface Props {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
}

export function MapPicker({ lat, lng, onChange }: Props) {
  const [center, setCenter] = useState({ lat, lng });
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return (
      <p className="text-sm text-amber-700 bg-amber-50 p-3 rounded">
        Set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to enable map picker.
      </p>
    );
  }

  return (
    <LoadScript googleMapsApiKey={apiKey}>
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={center}
        zoom={14}
        onClick={(e) => {
          if (e.latLng) {
            const newLat = e.latLng.lat();
            const newLng = e.latLng.lng();
            setCenter({ lat: newLat, lng: newLng });
            onChange(newLat, newLng);
          }
        }}
      >
        <Marker
          position={center}
          draggable
          onDragEnd={(e) => {
            if (e.latLng) {
              const newLat = e.latLng.lat();
              const newLng = e.latLng.lng();
              setCenter({ lat: newLat, lng: newLng });
              onChange(newLat, newLng);
            }
          }}
        />
      </GoogleMap>
    </LoadScript>
  );
}
