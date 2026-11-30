import { afterEach, describe, expect, it, vi } from "vitest";
import { createOllamaLocalAdapter } from "@/lib/ai/providers/ollama-local-adapter";

const request = {
  task: "job-requirement-extraction" as const,
  systemPrompt: "Return a JSON object.",
  userPrompt: "Extract requirements.",
  responseFormat: "json" as const,
};

function fetcher(body: unknown, status = 200, headers?: HeadersInit) {
  return vi
    .fn<typeof fetch>()
    .mockResolvedValue(new Response(JSON.stringify(body), { status, headers }));
}

afterEach(() => vi.unstubAllEnvs());

describe("Ollama Local adapter", (, () => {
  it("preserves retry-after information for rate limits", async () => {
      const call = fetcher({}, 429, { "retry-after": "2" });
      await expect(
        createOllamaLocalAdapter({ model: "local", fetcher: call }).complete(
          request,
        ),
      ).rejects.toMatchObject({
        code: "rate-limited",
        retryable: true,
        retryAfterMs: 2000,
      });
    });

  it("rejects malformed provider responses", async () => {
      const call = fetcher({ message: { content: 42 } });
      await expect(
        createOllamaLocalAdapter({ model: "local", fetcher: call }).complete(
          request,
        ),
      ).rejects.toMatchObject({ code: "invalid-response" });
    });

  it("classifies request timeouts as retryable", async () => {
      const call = vi
        .fn<typeof fetch>()
        .mockRejectedValue(
          Object.assign(new Error("timed out"), { name: "TimeoutError" }),
        );
      await expect(
        createOllamaLocalAdapter({ model: "local", fetcher: call }).complete(
          request,
        ),
      ).rejects.toMatchObject({ code: "timeout", retryable: true });
    });
});
