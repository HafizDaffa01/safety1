import { describe, expect, it } from "vitest";
import { detectRedFlag, evaluateAsnt, normalizeText } from "./triage";

describe("red flags", () => {
  it("detects an emergency phrase", () => {
    expect(detectRedFlag("Saya muntah darah sejak pagi")).toBe("muntah darah");
  });

  it("does not flag a common complaint", () => {
    expect(detectRedFlag("demam biasa dan pilek")).toBeNull();
  });

  it("normalizes punctuation and case", () => {
    expect(normalizeText("Nyeri DADA!!!")).toBe("nyeri dada");
  });
});

describe("ASNT outcomes", () => {
  it("keeps an alert victim out of the emergency branch", () => {
    const outcome = evaluateAsnt("awas", "normal");

    expect(outcome.emergency).toBe(false);
    expect(outcome.cpr).toBe(false);
    expect(outcome.call112).toBe(false);
  });

  it("does not start CPR when a pain-responsive victim breathes normally", () => {
    const outcome = evaluateAsnt("nyeri", "normal");

    expect(outcome.emergency).toBe(true);
    expect(outcome.call112).toBe(true);
    expect(outcome.cpr).toBe(false);
    expect(outcome.recoveryPosition).toBe(true);
  });

  it("starts CPR for an unresponsive victim with abnormal breathing", () => {
    const outcome = evaluateAsnt("tidak_respon", "abnormal");

    expect(outcome.emergency).toBe(true);
    expect(outcome.cpr).toBe(true);
    expect(outcome.call112).toBe(true);
  });

  it("starts CPR for a voice-responsive victim with abnormal breathing", () => {
    const outcome = evaluateAsnt("suara", "abnormal");

    expect(outcome.cpr).toBe(true);
  });
});
