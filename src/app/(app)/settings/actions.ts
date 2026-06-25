"use server";

import { getOrchestrator } from "@/lib/ai/orchestrator/ai-orchestrator";
import type { AIProvider, AIProviderName } from "@/lib/ai/ai-client";

interface TestResult {
  success: boolean;
  provider: string;
  message: string;
  latencyMs?: number;
}

async function createTestProvider(
  provider: string,
  apiKey?: string,
  model?: string
): Promise<AIProvider> {
  switch (provider) {
    case "anthropic": {
      const { createAnthropicProvider } = await import("@/lib/ai/providers/anthropic");
      return createAnthropicProvider(apiKey!, model);
    }
    case "openai": {
      const { createOpenAIProvider } = await import("@/lib/ai/providers/openai");
      return createOpenAIProvider(apiKey!, model);
    }
    case "gemini": {
      const { createGeminiProvider } = await import("@/lib/ai/providers/gemini");
      return createGeminiProvider(apiKey!, model);
    }
    case "groq": {
      const { createGroqProvider } = await import("@/lib/ai/providers/groq");
      return createGroqProvider(apiKey!, model);
    }
    case "ollama": {
      const { createOllamaProvider } = await import("@/lib/ai/providers/ollama");
      return createOllamaProvider(model);
    }
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}

export async function testProviderAction(
  provider: string,
  apiKey?: string,
  model?: string
): Promise<TestResult> {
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
  const trimmedKey = apiKey?.trim() || undefined;
  const orchestrator = getOrchestrator();
  orchestrator.setDynamicConfig({
    provider: provider as AIProviderName,
    apiKey: trimmedKey,
    model: model || undefined,
  });
}
