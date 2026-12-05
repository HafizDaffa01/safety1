import { extractJson } from "./schema";
import { WOUND_SYSTEM_PROMPT, WOUND_USER_PROMPT } from "./prompt";

type VisionInput = {
  imageBase64: string;
  mimeType: string;
};

type MessageContent = string | Array<{ type?: string; text?: string }>;

type ChatCompletionResponse = {
  choices?: Array<{
    message?: {
      content?: MessageContent;
    };
  }>;
};

function contentToText(content: MessageContent | undefined): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => (part && typeof part.text === "string" ? part.text : ""))
      .join("\n");
  }
  return "";
}

export async function callVisionProvider(input: VisionInput): Promise<unknown> {
  const baseUrl = process.env.AI_BASE_URL?.replace(/\/+$/, "");
  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_VISION_MODEL;

  if (!baseUrl || !apiKey || !model) {
    throw new Error("AI provider belum dikonfigurasi");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        max_tokens: 700,
        messages: [
          { role: "system", content: WOUND_SYSTEM_PROMPT },
          {
            role: "user",
            content: [
              { type: "text", text: WOUND_USER_PROMPT },
              {
                type: "image_url",
                image_url: {
                  url: `data:${input.mimeType};base64,${input.imageBase64}`,
                },
              },
            ],
          },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error("AI provider error", response.status, detail.slice(0, 500));
      throw new Error(`AI provider responded ${response.status}`);
    }

    const payload = (await response.json()) as ChatCompletionResponse;
    const content = payload.choices?.[0]?.message?.content;
    const text = contentToText(content);

    return extractJson(text);
  } finally {
    clearTimeout(timeout);
  }
}