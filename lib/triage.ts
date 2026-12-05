import type { AsntLevel, AsntOutcome, BreathingStatus } from "./types";

export const RED_FLAGS = [
  "muntah darah",
  "bab berdarah",
  "berak darah",
  "nyeri dada",
  "sesak napas",
  "pingsan",
  "kejang",
  "pendarahan hebat",
  "perdarahan hebat",
  "tidak sadar",
  "luka bakar luas",
  "nyeri kepala hebat",
  "leher kaku",
] as const;

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function detectRedFlag(text: string): string | null {
  const normalized = normalizeText(text);
  if (!normalized) return null;

  return RED_FLAGS.find((flag) => normalized.includes(flag)) ?? null;
}

export function evaluateAsnt(
  level: AsntLevel,
  breathing: BreathingStatus,
): AsntOutcome {
  if (level === "awas") {
    return {
      emergency: false,
      cpr: false,
      call112: false,
      recoveryPosition: false,
      needsBreathingCheck: false,
      message:
        "Korban sadar dan responsif. Pantau kondisi dan cari bantuan jika memburuk.",
    };
  }

  if (breathing === "abnormal") {
    return {
      emergency: true,
      cpr: true,
      call112: true,
      recoveryPosition: false,
      needsBreathingCheck: false,
      message:
        "Napas tidak normal. Mulai kompresi dada 110 BPM dan hubungi 112 sekarang.",
    };
  }

  return {
    emergency: true,
    cpr: false,
    call112: true,
    recoveryPosition: true,
    needsBreathingCheck: false,
    message:
      "Napas normal. Posisikan pemulihan, pantau napas, dan tetap hubungi 112.",
  };
}
