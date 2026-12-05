import { z } from "zod";
import type { Med } from "./types";
import { normalizeText } from "./triage";

export const medSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    genericName: z.string().min(1),
    category: z.enum(["bebas", "bebas_terbatas"]),
    forms: z.array(z.string().min(1)).min(1),
    indications: z.array(z.string().min(1)).min(1),
    symptomKeywords: z.array(z.string().min(1)).min(1),
    labelDose: z.string().min(1),
    warnings: z.array(z.string().min(1)).min(1),
    contraindications: z.array(z.string().min(1)).min(1),
    maxDurationDays: z.number().int().positive().optional(),
    source: z.string().min(1),
  })
  .strict();

export function searchMeds(meds: Med[], query: string): Med[] {
  const normalizedQuery = normalizeText(query);
  if (!normalizedQuery) return [];

  return meds
    .map((med) => {
      const haystack = normalizeText(
        [med.name, med.genericName, ...med.indications, ...med.symptomKeywords].join(" "),
      );
      let score = 0;

      if (normalizeText(med.name).includes(normalizedQuery)) score += 5;
      if (normalizeText(med.genericName).includes(normalizedQuery)) score += 4;
      if (haystack.includes(normalizedQuery)) score += 3;

      for (const keyword of med.symptomKeywords) {
        const normalizedKeyword = normalizeText(keyword);
        if (normalizedQuery.includes(normalizedKeyword)) score += 2;
      }

      return { med, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.med.name.localeCompare(b.med.name))
    .map((entry) => entry.med);
}
