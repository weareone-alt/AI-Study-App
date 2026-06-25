"use server";

import { getOrchestrator } from "@/lib/ai/orchestrator/ai-orchestrator";
import type { AIProvider, AIProviderName } from "@/lib/ai/ai-client";

const VALID_PROVIDERS = ["ollama", "groq", "gemini", "openai", "anthropic"];

interface TestResult {
  success: boolean;
  provider: string;
  message: string;
  latencyMs?: number;
}

function isValidProvider(provider: string): provider is AIProviderName {
  return VALID_PROVIDERS.includes(provider);
}

async function createTestProvider(
  provider: AIProviderName,
  apiKey: string | undefined,
  model: string | undefined
): Promise<AIProvider> {
  switch (provider) {
    case "anthropic": {
      if (!apiKey) throw new Error("Anthropic API key is required.");
      const { createAnthropicProvider } = await import("@/lib/ai/providers/anthropic");
      return createAnthropicProvider(apiKey, model);
    }
    case "openai": {
      if (!apiKey) throw new Error("OpenAI API key is required.");
      const { createOpenAIProvider } = await import("@/lib/ai/providers/openai");
      return createOpenAIProvider(apiKey, model);
    }
    case "gemini": {
      if (!apiKey) throw new Error("Gemini API key is required.");
      const { createGeminiProvider } = await import("@/lib/ai/providers/gemini");
      return createGeminiProvider(apiKey, model);
    }
    case "groq": {
      if (!apiKey) throw new Error("Groq API key is required.");
      const { createGroqProvider } = await import("@/lib/ai/providers/groq");
      return createGroqProvider(apiKey, model);
    }
    case "ollama": {
      const { createOllamaProvider } = await import("@/lib/ai/providers/ollama");
      return createOllamaProvider(model);
    }
  }
}

export async function testProviderAction(
  provider: string,
  apiKey?: string,
  model?: string
): Promise<TestResult> {
  if (!isValidProvider(provider)) {
    return { success: false, provider, message: `Invalid provider: ${provider}` };
  }

  const start = Date.now();
  const trimmedKey = apiKey?.trim() || undefined;

  try {
    const testProvider = await createTestProvider(provider, trimmedKey, model);
    const response = await testProvider.complete({
      model: model || "",
      systemPrompt: "You are a helpful assistant.",
      userPrompt: 'Respond with exactly: {"status":"ok"}',
      maxTokens: 50,
    });

    const latencyMs = Date.now() - start;

    if (response.text && response.text.length > 0) {
      return {
        success: true,
        provider,
        message: `Connected successfully (${latencyMs}ms)`,
        latencyMs,
      };
    }

    return {
      success: false,
      provider,
      message: "Provider returned empty response.",
    };
  } catch (error) {
    return {
      success: false,
      provider,
      message:
        error instanceof Error
          ? error.message.slice(0, 150)
          : "Connection failed.",
    };
  }
}

export async function getInstalledModelsAction(): Promise<string[]> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch("http://localhost:11434/api/tags", {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) return [];
    const data = (await res.json()) as { models?: { name: string }[] };
    return data.models?.map((m) => m.name) ?? [];
  } catch {
    return [];
  }
}

export async function syncProviderAction(
  provider: string,
  apiKey?: string,
  model?: string
): Promise<void> {
  if (!isValidProvider(provider)) return;

  const trimmedKey = apiKey?.trim() || undefined;
  const orchestrator = getOrchestrator();
  orchestrator.setDynamicConfig({
    provider,
    apiKey: trimmedKey,
    model: model || undefined,
  });
}

export async function getRateLimitAction(): Promise<{
  requestsRemaining?: number;
  requestsLimit?: number;
  tokensRemaining?: number;
  tokensLimit?: number;
  requestsReset?: string;
  tokensReset?: string;
} | null> {
  const orchestrator = getOrchestrator();
  return orchestrator.getRateLimit();
}
