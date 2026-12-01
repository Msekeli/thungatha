import type { AiCompletionResult } from "../contracts";
import { AiProviderError } from "../errors";

const extractCandidate = (value: unknown) => {
  if (!value || typeof value !== "object") return null;
  const candidates = (value as { candidates?: unknown[] }).candidates;
  const first = candidates?.[0] as
    | { content?: { parts?: { text?: unknown }[] }; finishReason?: string }
    | undefined;
  if (!first) return null;
  const content =
    first.content?.parts
      ?.map((part) => (typeof part.text === "string" ? part.text : ""))
      .join("") ?? "";
  return { content, finishReason: first.finishReason };
};

export function parseGeminiResponse(payload: unknown, model: string): AiCompletionResult {
  const candidate = extractCandidate(payload);
  if (
    candidate?.finishReason?.toUpperCase() === "MAX_TOKENS" ||
    candidate?.finishReason?.toUpperCase() === "LENGTH"
  ) {
    throw new AiProviderError(
      "Gemini truncated the structured response at its output-token limit.",
      { code: "output-limit", provider: "gemini", retryable: false },
    );
  }
  if (!candidate?.content) {
    const finishReason = candidate?.finishReason;
    const blocked = finishReason === "SAFETY" || finishReason === "RECITATION";
    throw new AiProviderError(
      blocked
        ? `Gemini did not return content because generation was blocked (${finishReason}).`
        : `Gemini returned no usable candidate content${finishReason ? ` (finish reason: ${finishReason})` : ""}.`,
      { code: blocked ? "content-filtered" : "invalid-response", provider: "gemini" },
    );
  }
  const usage = (payload as {
    usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
  })?.usageMetadata;
  return {
    ...candidate,
    provider: "gemini",
    model,
    usage: {
      inputTokens: usage?.promptTokenCount,
      outputTokens: usage?.candidatesTokenCount,
    },
  };
}
