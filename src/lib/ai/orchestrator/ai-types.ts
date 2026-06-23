export interface OrchestratorRequest {
  systemPrompt: string;
  userPrompt: string;
  maxTokens: number;
  timeoutMs?: number;
  maxRetries?: number;
  label?: string;
}

export interface OrchestratorResponse {
  text: string;
  provider: string;
  model: string;
  latencyMs: number;
  retries: number;
}

export interface OrchestratorConfig {
  defaultTimeoutMs: number;
  defaultMaxRetries: number;
}

export const DEFAULT_ORCHESTRATOR_CONFIG: OrchestratorConfig = {
  defaultTimeoutMs: 120000,
  defaultMaxRetries: 1,
};
