import type { Earthquake, LatLng } from "./types";

export const DEMO_LOCATION: LatLng = { lat: -6.2, lng: 106.816 };

export const DEMO_QUAKE: Earthquake = {
  dateTime: new Date().toISOString(),
  coordinates: [-6.1, 106.9],
  magnitude: 6.5,
  depthKm: 10,
  region: "SIMULASI — 12 km timur laut Jakarta",
  potentialTsunami: "Tidak berpotensi tsunami (simulasi)",
};

export const LOCATION_PRESETS: Array<{ label: string; location: LatLng }> = [
  { label: "Jakarta", location: { lat: -6.2, lng: 106.816 } },
  { label: "Bandung", location: { lat: -6.9175, lng: 107.6191 } },
  { label: "Surabaya", location: { lat: -7.2575, lng: 112.7521 } },
  { label: "Sekolah (demo)", location: DEMO_LOCATION },
];