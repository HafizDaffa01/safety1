export type LatLng = { lat: number; lng: number };

export type Earthquake = {
  dateTime: string;
  coordinates: [number, number]; // lat, lng
  magnitude: number;
  depthKm: number;
  region: string;
  potentialTsunami: string;
  shakemap?: string;
};

export type AsntLevel = "awas" | "suara" | "nyeri" | "tidak_respon";
export type BreathingStatus = "normal" | "abnormal";

export type AsntOutcome = {
  emergency: boolean;
  cpr: boolean;
  call112: boolean;
  recoveryPosition: boolean;
  needsBreathingCheck: boolean;
  message: string;
};

export type MedCategory = "bebas" | "bebas_terbatas";

export type Med = {
  id: string;
  name: string;
  genericName: string;
  category: MedCategory;
  forms: string[];
  indications: string[];
  symptomKeywords: string[];
  labelDose: string;
  warnings: string[];
  contraindications: string[];
  maxDurationDays?: number;
  source: string;
};

export type KompakData = {
  keluhan: string;
  obat: string;
  makanan: string;
  penyakit: string;
  alergi: string;
  kejadian: string;
};

export type WoundAssessment = {
  imageQuality: "poor" | "ok" | "good";
  confidence: "low" | "medium" | "high";
  observable: string[];
  severity: "minor" | "moderate" | "urgent";
  immediateActions: string[];
  avoid: string[];
  escalate: boolean;
  escalateReason?: string;
};

export type TabId = "peta" | "p3k" | "obat" | "info";
