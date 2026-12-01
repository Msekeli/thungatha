import { describe, expect, it, vi } from "vitest";
import type {
  AiCompletionRequest,
  AiCompletionResult,
  AiProviderAdapter,
} from "@/lib/ai/contracts";
import { AiProviderError } from "@/lib/ai/errors";
import {
  completeWithRetry,
  resolveProviderPlan,
} from "@/lib/ai/provider-router";

const request: AiCompletionRequest = {
  task: "job-requirement-extraction",
  systemPrompt: "Return JSON.",
  userPrompt: "Extract job requirements.",
  responseFormat: "json",
};

function result(): AiCompletionResult {
  return { content: '{"ok":true}', provider: "gemini", model: "test-model" };
}

describe("AI provider configuration", () => {
  it("uses Groq as primary and Gemini as fallback when both are enabled in that order", () => {
    vi.stubEnv("AI_ENABLED_PROVIDERS", "groq,gemini");
    vi.stubEnv("AI_PROVIDER", "groq");
    vi.stubEnv("AI_DEFAULT_PROVIDER", "groq");
    vi.stubEnv("GROQ_ENABLED", "true");
    vi.stubEnv("GEMINI_ENABLED", "true");
    vi.stubEnv("OLLAMA_LOCAL_ENABLED", "false");

    expect(resolveProviderPlan()).toEqual({
      primary: "groq",
      fallbacks: ["gemini"],
    });
  });

  it("uses only Gemini when it is the sole listed and enabled provider", () => {
    vi.stubEnv("AI_ENABLED_PROVIDERS", "gemini");
    vi.stubEnv("AI_PROVIDER", "gemini");
    vi.stubEnv("AI_DEFAULT_PROVIDER", "gemini");
    vi.stubEnv("GEMINI_ENABLED", "true");
    vi.stubEnv("GROQ_ENABLED", "false");
    vi.stubEnv("OLLAMA_LOCAL_ENABLED", "true");
    expect(resolveProviderPlan()).toEqual({ primary: "gemini", fallbacks: [] });
  });

  it("does not allow provider flags to override the allow-list", () => {
    vi.stubEnv("AI_ENABLED_PROVIDERS", "gemini");
    vi.stubEnv("AI_PROVIDER", "gemini");
    vi.stubEnv("GEMINI_ENABLED", "true");
    vi.stubEnv("GROQ_ENABLED", "true");
    expect(resolveProviderPlan()).toEqual({ primary: "gemini", fallbacks: [] });
  });

  it("rejects a selected provider that is disabled", () => {
    vi.stubEnv("AI_ENABLED_PROVIDERS", "gemini");
    vi.stubEnv("AI_PROVIDER", "groq");
    vi.stubEnv("GEMINI_ENABLED", "true");
    vi.stubEnv("GROQ_ENABLED", "true");
    expect(() => resolveProviderPlan()).toThrow(/not enabled/);
  });

  it("uses only enabled providers after the primary as ordered fallbacks", () => {
    vi.stubEnv("AI_ENABLED_PROVIDERS", "gemini,groq,ollama-local");
    vi.stubEnv("AI_PROVIDER", "gemini");
    vi.stubEnv("GEMINI_ENABLED", "true");
    vi.stubEnv("GROQ_ENABLED", "true");
    vi.stubEnv("OLLAMA_LOCAL_ENABLED", "false");
    expect(resolveProviderPlan()).toEqual({
      primary: "gemini",
      fallbacks: ["groq"],
    });
  });
});

