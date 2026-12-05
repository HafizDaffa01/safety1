import bearing from "@turf/bearing";
import circle from "@turf/circle";
import destination from "@turf/destination";
import distance from "@turf/distance";
import { point } from "@turf/helpers";
import type { Feature, Polygon } from "geojson";
import type { Earthquake, LatLng } from "./types";

export const HAZARD_RADIUS_KM = 50;
export const HAZARD_MIN_MAGNITUDE = 6;

export function distanceKm(a: LatLng, b: LatLng): number {
  return distance(point([a.lng, a.lat]), point([b.lng, b.lat]), { units: "kilometers" });
}

export function isHazardous(quake: Earthquake, user: LatLng): boolean {
  const [lat, lng] = quake.coordinates;
  return (
    quake.magnitude >= HAZARD_MIN_MAGNITUDE &&
    distanceKm(user, { lat, lng }) <= HAZARD_RADIUS_KM
  );
}

export function hazardCircle(
  center: LatLng,
  radiusKm = HAZARD_RADIUS_KM,
): Feature<Polygon> {
  return circle([center.lng, center.lat], radiusKm, {
    steps: 64,
    units: "kilometers",
  });
}

export function bearingToCompass(degrees: number): string {
  const normalized = ((degrees % 360) + 360) % 360;
  const labels = [
    "Utara",
    "Timur Laut",
    "Timur",
    "Tenggara",
    "Selatan",
    "Barat Daya",
    "Barat",
    "Barat Laut",
  ];
  return labels[Math.round(normalized / 45) % 8];
}

export function evacuationDirection(
  user: LatLng,
  quake: Earthquake,
): { bearingDeg: number; compass: string; destination: LatLng } {
  const [epicenterLat, epicenterLng] = quake.coordinates;
  const rawBearing = bearing(
    point([epicenterLng, epicenterLat]),
    point([user.lng, user.lat]),
  );
  const bearingDeg = ((rawBearing % 360) + 360) % 360;
  const target = destination(point([user.lng, user.lat]), 20, bearingDeg, {
    units: "kilometers",
  });
  const [lng, lat] = target.geometry.coordinates;

  return {
    bearingDeg,
    compass: bearingToCompass(bearingDeg),
    destination: { lat, lng },
  };
}
