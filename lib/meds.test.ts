import { describe, expect, it } from "vitest";
import medsJson from "../public/data/meds.json";
import { medSchema, searchMeds } from "./meds";

const meds = medSchema.array().parse(medsJson);

describe("meds data", () => {
  it("contains 8–10 validated label-cited entries", () => {
    expect(meds.length).toBeGreaterThanOrEqual(8);
    expect(meds.length).toBeLessThanOrEqual(10);
    for (const med of meds) {
      expect(med.source.length).toBeGreaterThan(0);
      expect(med.labelDose.length).toBeGreaterThan(0);
    }
  });
});

describe("searchMeds", () => {
  it("finds paracetamol for fever", () => {
    const result = searchMeds(meds, "demam");

    expect(result.map((med) => med.id)).toContain("paracetamol");
  });

  it("finds an antihistamine for allergy and itching", () => {
    const result = searchMeds(meds, "alergi gatal");

    expect(result.some((med) => med.category === "bebas_terbatas")).toBe(true);
  });

  it("returns an empty array for an empty query", () => {
    expect(searchMeds(meds, "   ")).toEqual([]);
  });
});
