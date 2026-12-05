import type { Metadata } from "next";
import { FirstAidTab } from "@/components/firstaid/FirstAidTab";

export const metadata: Metadata = {
  title: "P3K Darurat — Safety1",
};

export default function P3kPage() {
  return <FirstAidTab />;
}