import { describe, expect, it } from "vitest";
import { parseBmkgAutoGempa } from "./bmkg";

const fixture = {
  Infogempa: {
    gempa: {
      Tanggal: "29 Nov 2026",
      Jam: "08:30:49 WIB",
      DateTime: "2026-11-29T01:30:49+00:00",
      Coordinates: "3.00,126.76",
      Magnitude: "5.2",
      Kedalaman: "10 km",
      Wilayah: "111 km Tenggara MELONGUANE-SULUT",
      Potensi: "Tidak berpotensi tsunami",
      Shakemap: "20261129083332.mmi.jpg",
    },
  },
};

describe("parseBmkgAutoGempa", () => {
  it("parses the BMKG autogempa shape", () => {
    const result = parseBmkgAutoGempa(fixture);

    expect(result.coordinates).toEqual([3, 126.76]);
    expect(result.magnitude).toBe(5.2);
    expect(result.depthKm).toBe(10);
    expect(result.region).toContain("MELONGUANE");
    expect(result.potentialTsunami).toContain("Tidak berpotensi");
    expect(result.shakemap).toBe("20261129083332.mmi.jpg");
  });

  it("rejects an unknown payload", () => {
    expect(() => parseBmkgAutoGempa({})).toThrow("Format BMKG tidak dikenal");
  });

  it("rejects invalid coordinates", () => {
    const broken = structuredClone(fixture);
    broken.Infogempa.gempa.Coordinates = "999,126.76";

    expect(() => parseBmkgAutoGempa(broken)).toThrow("Koordinat BMKG tidak valid");
  });
});
