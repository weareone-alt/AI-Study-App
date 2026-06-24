"use server";

import { getOrchestrator } from "@/lib/ai/orchestrator/ai-orchestrator";
import type { AIProviderName } from "@/lib/ai/ai-client";

interface TestResult {
  success: boolean;
  provider: string;
  message: string;
  latencyMs?: number;
}

export async function testProviderAction(
  provider: string,
  apiKey?: string,
  model?: string
): Promise<TestResult> {
  const start = Date.now();
  const orchestrator = getOrchestrator();
  const previousConfig = orchestrator.getDynamicConfig();

  try {
    orchestrator.setDynamicConfig({
      provider: provider as AIProviderName,
      apiKey: apiKey || undefined,
      model: model || undefined,
    });

    const response = await orchestrator.complete({
      systemPrompt: "You are a helpful assistant.",
      userPrompt: 'Respond with exactly: {"status":"ok"}',
      maxTokens: 50,
      timeoutMs: provider === "ollama" ? 180000 : 15000,
      maxRetries: 0,
      label: "connection-test",
    });

    const latencyMs = Date.now() - start;

    if (previousConfig) {
      orchestrator.setDynamicConfig(previousConfig);
    } else {
      orchestrator.clearDynamicConfig();
    }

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
    if (previousConfig) {
      orchestrator.setDynamicConfig(previousConfig);
    } else {
      orchestrator.clearDynamicConfig();
    }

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
  const orchestrator = getOrchestrator();
  orchestrator.setDynamicConfig({
    provider: provider as AIProviderName,
    apiKey: apiKey || undefined,
    model: model || undefined,
  });
}
