import { NextResponse } from "next/server";
import { z } from "zod";
import { callVisionProvider } from "@/lib/ai/provider";
import { checkRateLimit } from "@/lib/ai/rateLimit";
import { parseWoundAssessment } from "@/lib/ai/schema";

export const runtime = "nodejs";
export const maxDuration = 30;

const requestSchema = z
  .object({
    imageBase64: z.string().min(100).max(6_000_000),
    mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  })
  .strict();

export async function POST(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip = forwardedFor?.split(",")[0]?.trim() || "unknown";

  if (!checkRateLimit(`ai:${ip}`)) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan. Coba lagi beberapa menit lagi.", code: "RATE_LIMITED" },
      { status: 429 },
    );
  }

  if (
    !process.env.AI_BASE_URL ||
    !process.env.AI_API_KEY ||
    !process.env.AI_VISION_MODEL
  ) {
    return NextResponse.json(
      {
        error: "AI belum dikonfigurasi. Gunakan panduan P3K statis.",
        code: "AI_NOT_CONFIGURED",
      },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Body request harus JSON.", code: "INVALID_BODY" },
      { status: 400 },
    );
  }

  const parsedBody = requestSchema.safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json(
      { error: "Format gambar tidak valid.", code: "INVALID_IMAGE" },
      { status: 400 },
    );
  }

  const { imageBase64, mimeType } = parsedBody.data;
  const byteLength = Buffer.byteLength(imageBase64, "base64");

  if (byteLength > 4 * 1024 * 1024) {
    return NextResponse.json(
      { error: "Ukuran gambar maksimal 4 MB.", code: "IMAGE_TOO_LARGE" },
      { status: 413 },
    );
  }

  try {
    const raw = await callVisionProvider({ imageBase64, mimeType });
    const assessment = parseWoundAssessment(raw);

    if (!assessment) {
      console.error("AI invalid output", JSON.stringify(raw).slice(0, 2000));
      return NextResponse.json(
        {
          error: "AI mengembalikan format yang tidak aman. Gunakan panduan P3K statis.",
          code: "AI_INVALID_OUTPUT",
        },
        { status: 422 },
      );
    }

    return NextResponse.json({ assessment });
  } catch (error) {
    const aborted = error instanceof Error && error.name === "AbortError";
    console.error("AI route failed", error);

    return NextResponse.json(
      {
        error: aborted
          ? "AI terlalu lama merespons. Gunakan panduan P3K statis."
          : "AI sedang tidak tersedia. Gunakan panduan P3K statis.",
        code: aborted ? "AI_TIMEOUT" : "AI_PROVIDER_ERROR",
      },
      { status: aborted ? 504 : 502 },
    );
  }
}