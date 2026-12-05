import { describe, expect, it } from "vitest";
import {
  bearingToCompass,
  distanceKm,
  evacuationDirection,
  isHazardous,
} from "./geo";
import type { Earthquake } from "./types";

const quake: Earthquake = {
  dateTime: "2026-11-30T00:00:00+00:00",
  coordinates: [-6.1, 106.9],
  magnitude: 6.5,
  depthKm: 10,
  region: "SIMULASI",
  potentialTsunami: "Tidak berpotensi tsunami",
};

describe("geo helpers", () => {
  it("computes distance between Jakarta and Bandung", () => {
    const km = distanceKm(
      { lat: -6.2, lng: 106.816 },
      { lat: -6.9175, lng: 107.6191 },
    );

    expect(km).toBeGreaterThan(100);
    expect(km).toBeLessThan(130);
  });

  it("flags a hazardous quake only for M6+ within 50 km", () => {
    const near = { lat: -6.2, lng: 106.816 };

    expect(isHazardous(quake, near)).toBe(true);
    expect(isHazardous({ ...quake, magnitude: 5.9 }, near)).toBe(false);
    expect(isHazardous(quake, { lat: -8.65, lng: 115.216 })).toBe(false);
  });

  it("points evacuation away from the epicenter", () => {
    const user = { lat: -6.2, lng: 106.816 };
    const direction = evacuationDirection(user, quake);

    expect(direction.compass).toMatch(/^Barat/);
    expect(direction.destination.lng).toBeLessThan(user.lng);
  });

  it("maps bearings to Indonesian compass labels", () => {
    expect(bearingToCompass(0)).toBe("Utara");
    expect(bearingToCompass(90)).toBe("Timur");
    expect(bearingToCompass(225)).toBe("Barat Daya");
    expect(bearingToCompass(359)).toBe("Utara");
  });
});
