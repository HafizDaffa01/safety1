import { describe, expect, it } from "vitest";
import { formatKompak } from "./kompak";

describe("formatKompak", () => {
  it("formats all six fields and uses a dash for empty values", () => {
    const text = formatKompak({
      keluhan: "Sesak napas",
      obat: "",
      makanan: "Nasi",
      penyakit: "Asma",
      alergi: "-",
      kejadian: "Kolaps saat upacara",
    });

    expect(text).toContain("KELUHAN: Sesak napas");
    expect(text).toContain("OBAT: -");
    expect(text).toContain("MAKANAN: Nasi");
    expect(text).toContain("PENYAKIT: Asma");
    expect(text).toContain("ALERGI: -");
    expect(text).toContain("KEJADIAN: Kolaps saat upacara");
  });
});
