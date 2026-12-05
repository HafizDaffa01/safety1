import type { Earthquake, LatLng } from "@/lib/types";

export type MapViewProps = {
  quake: Earthquake;
  userLocation: LatLng;
  hazardous: boolean;
  evacuation: {
    bearingDeg: number;
    compass: string;
    destination: LatLng;
  };
};