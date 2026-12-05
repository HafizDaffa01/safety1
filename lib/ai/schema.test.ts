import { describe, expect, it } from "vitest";
import { extractJson, parseWoundAssessment } from "./schema";

const valid = {
  imageQuality: "good",
  confidence: "medium",
  observable: ["luka lecet di lengan", "tepi luka bersih"],
  severity: "minor",
  immediateActions: ["cuci tangan", "bersihkan luka dengan air bersih"],
  avoid: ["jangan beri odol"],
  escalate: false,
};

describe("parseWoundAssessment", () => {
  it("accepts a valid assessment", () => {
    expect(parseWoundAssessment(valid)).toEqual(valid);
  });

  it("rejects a missing field", () => {
    const broken = { ...valid, immediateActions: undefined };
    expect(parseWoundAssessment(broken)).toBeNull();
  });

  it("rejects unknown fields", () => {
    expect(parseWoundAssessment({ ...valid, diagnosis: "infeksi" })).toBeNull();
  });

  it("still parses low confidence so the UI can refuse it", () => {
    expect(parseWoundAssessment({ ...valid, confidence: "low" })?.confidence).toBe("low");
  });

  it("treats a null escalateReason as absent", () => {
    const parsed = parseWoundAssessment({ ...valid, escalateReason: null });
    expect(parsed?.escalateReason).toBeUndefined();
  });

  it("treats an empty escalateReason as absent", () => {
    const parsed = parseWoundAssessment({ ...valid, escalateReason: "   " });
    expect(parsed?.escalateReason).toBeUndefined();
  });
});

describe("extractJson", () => {
  it("extracts JSON from a fenced block", () => {
    expect(extractJson("```json\n{\"ok\":true}\n```")).toEqual({ ok: true });
  });

  it("returns null for prose without JSON", () => {
    expect(extractJson("maaf, saya tidak bisa menganalisis")).toBeNull();
  });
});
