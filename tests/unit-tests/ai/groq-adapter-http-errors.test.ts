import { describe, expect, it, vi } from "vitest";
import { createGroqAdapter } from "@/lib/ai/providers/groq-adapter";

describe("Groq adapter", () => {
  it("does not treat unrelated HTTP 413 responses as retryable", async () => {
        const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
          new Response(
            JSON.stringify({
              error: { message: "Payload exceeds the maximum request size." },
            }),
            { status: 413 },
          ),
        );
        const adapter = createGroqAdapter({
          apiKey: "test-key",
          model: "openai/gpt-oss-120b",
          fetcher,
        });
    
        await expect(
          adapter.complete({
            task: "job-fit-assessment",
            systemPrompt: "Return JSON.",
            userPrompt: "Assess.",
            responseFormat: "json",
          }),
        ).rejects.toMatchObject({
          code: "unknown",
          provider: "groq",
          retryable: false,
        });
      });
});
