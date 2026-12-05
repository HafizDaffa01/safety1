import type { Metadata } from "next";
import { MapTab } from "@/components/map/MapTab";

export const metadata: Metadata = {
  title: "Peta Bencana — Safety1",
};

export default function PetaPage() {
  return <MapTab />;
}