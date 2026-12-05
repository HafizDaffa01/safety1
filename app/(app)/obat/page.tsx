import type { Metadata } from "next";
import { ObatPedia } from "@/components/meds/ObatPedia";

export const metadata: Metadata = {
  title: "ObatPedia — Safety1",
};

export default function ObatPage() {
  return <ObatPedia />;
}