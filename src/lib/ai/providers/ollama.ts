import type { AICompletionRequest, AICompletionResponse } from "../ai-types";
import type { AIProvider } from "../ai-client";

const DEFAULT_MODEL = "qwen2.5:14b";
const DEFAULT_BASE_URL = "http://localhost:11434";

export function createOllamaProvider(model?: string): AIProvider {
  const defaultModel = model || DEFAULT_MODEL;
  const baseUrl = process.env.OLLAMA_BASE_URL || DEFAULT_BASE_URL;

  return {
    async complete(
      request: AICompletionRequest
    ): Promise<AICompletionResponse> {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 300000);

      try {
        const response = await fetch(`${baseUrl}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            model: request.model || defaultModel,
            stream: false,
            keep_alive: "10m",
            format: "json",
            messages: [
              { role: "system", content: request.systemPrompt },
              { role: "user", content: request.userPrompt },
            ],
            options: {
              num_predict: Math.min(request.maxTokens, 2048),
              temperature: 0.3,
              num_ctx: 8192,
            },
          }),
        });

        if (!response.ok) {
          const error = await response.text();
          if (error.includes("not found")) {
            throw new Error(
              `Ollama model '${request.model || defaultModel}' not found. Run: ollama pull ${request.model || defaultModel}`
            );
          }
          throw new Error(`Ollama error: ${error}`);
        }

        const data = (await response.json()) as {
          message?: { content?: string };
        };
        const text = data.message?.content;

        if (!text) {
          throw new Error("Empty response from Ollama.");
        }

        return { text };
      } finally {
        clearTimeout(timeout);
      }
    },
  };
}
