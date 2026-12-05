"use client";

import L from "leaflet";
import {
  GeoJSON,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
} from "react-leaflet";
import { hazardCircle } from "@/lib/geo";
import type { MapViewProps } from "./map-types";

const quakeIcon = L.divIcon({
  className: "",
  html: '<div style="display:flex;height:28px;width:28px;align-items:center;justify-content:center;border-radius:9999px;background:#ef4444;color:white;font-weight:900;border:3px solid #fee2e2;box-shadow:0 0 0 6px rgba(239,68,68,.18)">!</div>',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

const userIcon = L.divIcon({
  className: "",
  html: '<div style="height:18px;width:18px;border-radius:9999px;background:#38bdf8;border:3px solid #e0f2fe;box-shadow:0 0 0 6px rgba(56,189,248,.2)"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

export default function DisasterMap({
  quake,
  userLocation,
  hazardous,
  evacuation,
}: MapViewProps) {
  const userPosition: [number, number] = [userLocation.lat, userLocation.lng];
  const quakePosition: [number, number] = [quake.coordinates[0], quake.coordinates[1]];
  const destination: [number, number] = [
    evacuation.destination.lat,
    evacuation.destination.lng,
  ];
  const tileUrl =
    process.env.NEXT_PUBLIC_MAP_TILE_URL ??
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
  const attribution =
    process.env.NEXT_PUBLIC_MAP_ATTRIBUTION ??
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

  return (
    <div
      className="overflow-hidden rounded-2xl border border-slate-800"
      role="region"
      aria-label="Peta gempa BMKG dan radius bahaya"
    >
      <MapContainer
        key={`${userLocation.lat}:${userLocation.lng}:${hazardous}`}
        center={userPosition}
        zoom={hazardous ? 10 : 6}
        scrollWheelZoom
        className="h-[420px] w-full"
      >
        <TileLayer attribution={attribution} url={tileUrl} />
        <Marker position={quakePosition} icon={quakeIcon}>
          <Popup>
            <strong>Gempa M{quake.magnitude}</strong>
            <br />
            {quake.region}
            <br />
            Kedalaman {quake.depthKm} km
          </Popup>
        </Marker>
        <Marker position={userPosition} icon={userIcon}>
          <Popup>Lokasi kamu</Popup>
        </Marker>
        {hazardous && (
          <GeoJSON
            data={hazardCircle(userLocation)}
            style={{
              color: "#ef4444",
              weight: 2,
              fillColor: "#ef4444",
              fillOpacity: 0.08,
            }}
          />
        )}
        {hazardous && (
          <Polyline
            positions={[userPosition, destination]}
            pathOptions={{ color: "#f59e0b", weight: 3, dashArray: "6 8" }}
          />
        )}
      </MapContainer>
    </div>
  );
}