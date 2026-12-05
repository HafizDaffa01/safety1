import type { Earthquake } from "./types";

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord | null {
  return typeof value === "object" && value !== null ? (value as UnknownRecord) : null;
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function parseNumber(value: unknown): number {
  const parsed = Number.parseFloat(asString(value).replace(",", ".").replace(/[^\d.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

/**
 * BMKG's autogempa payload is a small nested object. Keep the parser tolerant
 * because BMKG occasionally changes minor formatting details.
 */
export function parseBmkgAutoGempa(raw: unknown): Earthquake {
  const root = asRecord(raw);
  const infogempa = root ? asRecord(root.Infogempa) : null;
  const gempa = infogempa ? asRecord(infogempa.gempa) : null;

  if (!gempa) {
    throw new Error("Format BMKG tidak dikenal");
  }

  const coordinateText = asString(gempa.Coordinates);
  const coordinateParts = coordinateText.split(",").map((part) => Number.parseFloat(part.trim()));
  const latitude = coordinateParts[0];
  const longitude = coordinateParts[1];
  const magnitude = parseNumber(gempa.Magnitude);
  const depthKm = parseNumber(gempa.Kedalaman);
  const dateTime = asString(gempa.DateTime) || `${asString(gempa.Tanggal)} ${asString(gempa.Jam)}`.trim();
  const region = asString(gempa.Wilayah);
  const potentialTsunami = asString(gempa.Potensi);
  const shakemap = asString(gempa.Shakemap);

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new Error("Koordinat BMKG tidak valid");
  }

  if (!Number.isFinite(magnitude) || magnitude <= 0) {
    throw new Error("Magnitudo BMKG tidak valid");
  }

  if (!Number.isFinite(depthKm) || depthKm < 0) {
    throw new Error("Kedalaman BMKG tidak valid");
  }

  if (!dateTime || !region) {
    throw new Error("Waktu atau wilayah BMKG tidak lengkap");
  }

  return {
    dateTime,
    coordinates: [latitude, longitude],
    magnitude,
    depthKm,
    region,
    potentialTsunami: potentialTsunami || "Tidak diketahui",
    ...(shakemap && shakemap !== "-" ? { shakemap } : {}),
  };
}
