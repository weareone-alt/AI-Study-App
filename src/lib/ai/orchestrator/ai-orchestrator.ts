import type { AIProvider, AIProviderName } from "../ai-client";
import type { RateLimitInfo } from "../ai-types";
import { logError, logInfo } from "@/lib/debug";
import { buildCompletionRequest } from "./ai-request";
import {
  DEFAULT_ORCHESTRATOR_CONFIG,
  type OrchestratorConfig,
  type OrchestratorRequest,
  type OrchestratorResponse,
} from "./ai-types";

export interface DynamicProviderConfig {
  provider: AIProviderName;
  apiKey?: string;
  model?: string;
}

export class AIOrchestrator {
  private provider: AIProvider | null = null;
  private providerName: AIProviderName = "ollama";
  private model = "";
  private config: OrchestratorConfig;
  private dynamicConfig: DynamicProviderConfig | null = null;
  private lastRateLimit: RateLimitInfo | null = null;

  constructor(config?: Partial<OrchestratorConfig>) {
    this.config = { ...DEFAULT_ORCHESTRATOR_CONFIG, ...config };
  }

  getDynamicConfig(): DynamicProviderConfig | null {
    return this.dynamicConfig ? { ...this.dynamicConfig } : null;
  }

  getRateLimit(): RateLimitInfo | null {
    return this.lastRateLimit;
  }

  clearDynamicConfig(): void {
    this.dynamicConfig = null;
    this.provider = null;
  }

  setDynamicConfig(config: DynamicProviderConfig): void {
    if (
      this.dynamicConfig?.provider !== config.provider ||
      this.dynamicConfig?.apiKey !== config.apiKey ||
      this.dynamicConfig?.model !== config.model
    ) {
      this.provider = null;
      this.lastRateLimit = null;
      this.dynamicConfig = config;
    }
  }

  async resolve(): Promise<void> {
    if (this.provider) return;

    const dc = this.dynamicConfig;
    this.providerName = dc?.provider ?? (process.env.AI_PROVIDER as AIProviderName) ?? "ollama";
    this.model = dc ? (dc.model ?? "") : (process.env.AI_MODEL ?? "");

    switch (this.providerName) {
      case "anthropic": {
        const key = dc?.apiKey ?? process.env.ANTHROPIC_API_KEY;
        if (!key)
          throw new OrchestratorError(
            "Anthropic API key is missing. Add it in Settings or .env.local."
          );
        const { createAnthropicProvider } =
          await import("../providers/anthropic");
        this.provider = createAnthropicProvider(key, this.model || undefined);
        break;
      }
      case "openai": {
        const key = dc?.apiKey ?? process.env.OPENAI_API_KEY;
        if (!key)
          throw new OrchestratorError(
            "OpenAI API key is missing. Add it in Settings or .env.local."
          );
        const { createOpenAIProvider } = await import("../providers/openai");
        this.provider = createOpenAIProvider(key, this.model || undefined);
        break;
      }
      case "gemini": {
        const key = dc?.apiKey ?? process.env.GEMINI_API_KEY;
        if (!key)
          throw new OrchestratorError(
            "Gemini API key is missing. Add it in Settings or .env.local."
          );
        const { createGeminiProvider } = await import("../providers/gemini");
        this.provider = createGeminiProvider(key, this.model || undefined);
        break;
      }
      case "groq": {
        const key = dc?.apiKey ?? process.env.GROQ_API_KEY;
        if (!key)
          throw new OrchestratorError(
            "Groq API key is missing. Add it in Settings or .env.local."
          );
        const { createGroqProvider } = await import("../providers/groq");
        this.provider = createGroqProvider(key, this.model || undefined);
        break;
      }
      case "ollama": {
        const { createOllamaProvider } = await import("../providers/ollama");
        this.provider = createOllamaProvider(this.model || undefined);
        break;
      }
      default:
        throw new OrchestratorError(
          `Unknown AI provider '${this.providerName}'.`
        );
    }

    logInfo("AI Orchestrator", "Provider resolved", {
      stage: "Init",
      details: { provider: this.providerName },
    });
  }

  async complete(request: OrchestratorRequest): Promise<OrchestratorResponse> {
    await this.resolve();

    const timeoutMs = request.timeoutMs ?? this.config.defaultTimeoutMs;
    const maxRetries = request.maxRetries ?? this.config.defaultMaxRetries;
    const label = request.label ?? "request";

    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      const start = Date.now();

      try {
        const completionReq = buildCompletionRequest(request, this.model);
        const result = await this.executeWithTimeout(
          this.provider!.complete(completionReq),
          timeoutMs
        );
        const latencyMs = Date.now() - start;

        if (!result.text || result.text.trim().length === 0) {
          throw new Error("Empty response from AI provider.");
        }

        if (result.rateLimit) {
          this.lastRateLimit = result.rateLimit;
        }

        logInfo("AI Orchestrator", "Request completed", {
          stage: "Response",
          details: {
            label,
            provider: this.providerName,
            attempt: attempt + 1,
            responseLength: result.text.length,
            ...(result.rateLimit ? {
              rateLimitRequests: `${result.rateLimit.requestsRemaining}/${result.rateLimit.requestsLimit}`,
              rateLimitTokens: `${result.rateLimit.tokensRemaining}/${result.rateLimit.tokensLimit}`,
            } : {}),
          },
          durationMs: latencyMs,
        });

        return {
          text: result.text,
          provider: this.providerName,
          model: this.model,
          latencyMs,
          retries: attempt,
        };
      } catch (error) {
        const latencyMs = Date.now() - start;
        lastError = error instanceof Error ? error : new Error(String(error));

        logError("AI Orchestrator", "Request failed", {
          stage: "Response",
          details: {
            label,
            provider: this.providerName,
            attempt: attempt + 1,
            maxAttempts: maxRetries + 1,
            error: lastError.message.slice(0, 150),
          },
          durationMs: latencyMs,
        });

        if (attempt < maxRetries) {
          const backoffMs = 1000 * (attempt + 1);
          await this.sleep(backoffMs);
        }
      }
    }

    throw new OrchestratorError(
      `AI generation failed after ${maxRetries + 1} attempts: ${lastError?.message ?? "Unknown error"}`,
      lastError ?? undefined
    );
  }

  private async executeWithTimeout<T>(
    promise: Promise<T>,
    timeoutMs: number
  ): Promise<T> {
    let timer: ReturnType<typeof setTimeout>;

    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(
        () => reject(new Error(`AI request timed out after ${timeoutMs}ms`)),
        timeoutMs
      );
    });

    try {
      return await Promise.race([promise, timeout]);
    } finally {
      clearTimeout(timer!);
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export class OrchestratorError extends Error {
  public readonly cause?: Error;

  constructor(message: string, cause?: Error) {
    super(message);
    this.name = "OrchestratorError";
    this.cause = cause;
  }
}

let instance: AIOrchestrator | null = null;

export function getOrchestrator(): AIOrchestrator {
  if (!instance) {
    instance = new AIOrchestrator();
  }
  return instance;
}
