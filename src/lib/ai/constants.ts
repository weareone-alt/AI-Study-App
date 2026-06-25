import { getOrchestrator } from "./orchestrator/ai-orchestrator";

export const MAX_INPUT_LOCAL = 15_000;
export const MAX_INPUT_CLOUD = 100_000;
export const SERVICE_TIMEOUT_MS = 120_000;
export const LOCAL_SERVICE_TIMEOUT_MS = 300_000;

export function isLocalProvider(): boolean {
  const orchestrator = getOrchestrator();
  const dc = orchestrator.getDynamicConfig();
  const provider = dc?.provider ?? process.env.AI_PROVIDER ?? "ollama";
  return provider.toLowerCase() === "ollama";
}

export function getMaxInput(): number {
  return isLocalProvider() ? MAX_INPUT_LOCAL : MAX_INPUT_CLOUD;
}

export function capInput(text: string): string {
  const trimmed = text.trim();
  const limit = getMaxInput();
  return trimmed.length > limit ? trimmed.slice(0, limit) : trimmed;
}
