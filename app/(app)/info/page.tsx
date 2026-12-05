import type { Metadata } from "next";
import { InfoTab } from "@/components/info/InfoTab";

export const metadata: Metadata = {
  title: "Info — Safety1",
};

export default function InfoPage() {
  return <InfoTab />;
}