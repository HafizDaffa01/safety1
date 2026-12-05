import type { KompakData } from "./types";

const FIELDS: Array<[keyof KompakData, string]> = [
  ["keluhan", "KELUHAN"],
  ["obat", "OBAT"],
  ["makanan", "MAKANAN"],
  ["penyakit", "PENYAKIT"],
  ["alergi", "ALERGI"],
  ["kejadian", "KEJADIAN"],
];

export function formatKompak(data: KompakData): string {
  return FIELDS.map(([key, label]) => {
    const value = data[key].trim();
    return `${label}: ${value || "-"}`;
  }).join("\n");
}
