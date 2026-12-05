import { NextResponse } from "next/server";
import { parseBmkgAutoGempa } from "@/lib/bmkg";

export const revalidate = 60;

const BMKG_URL = "https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json";

export async function GET() {
  try {
    const response = await fetch(BMKG_URL, {
      next: { revalidate: 60 },
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      throw new Error(`BMKG responded ${response.status}`);
    }

    const earthquake = parseBmkgAutoGempa(await response.json());

    return NextResponse.json(
      { earthquake, fetchedAt: new Date().toISOString() },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      },
    );
  } catch (error) {
    console.error("BMKG fetch failed", error);
    return NextResponse.json(
      {
        error: "Data gempa BMKG belum tersedia.",
        code: "BMKG_UNAVAILABLE",
      },
      { status: 502 },
    );
  }
}