import { z } from "zod";
import type { WoundAssessment } from "../types";

export const woundAssessmentSchema = z
  .object({
    imageQuality: z.enum(["poor", "ok", "good"]),
    confidence: z.enum(["low", "medium", "high"]),
    observable: z.array(z.string().min(1)).min(1),
    severity: z.enum(["minor", "moderate", "urgent"]),
    immediateActions: z.array(z.string().min(1)).min(1),
    avoid: z.array(z.string().min(1)).min(1),
    escalate: z.boolean(),
    escalateReason: z
      .string()
      .nullish()
      .transform((value) => value?.trim() || undefined),
  })
  .strict();

export function parseWoundAssessment(value: unknown): WoundAssessment | null {
  const result = woundAssessmentSchema.safeParse(value);
  return result.success ? result.data : null;
}

export function extractJson(text: string): unknown {
  const trimmed = text.trim();
  if (!trimmed) return null;

  try {
    return JSON.parse(trimmed);
  } catch {
    // Some providers wrap JSON in markdown fences or prose.
  }

  const withoutFences = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(withoutFences);
  } catch {
    const start = withoutFences.indexOf("{");
    const end = withoutFences.lastIndexOf("}");
    if (start < 0 || end <= start) return null;

    try {
      return JSON.parse(withoutFences.slice(start, end + 1));
    } catch {
      return null;
    }
  }
}
