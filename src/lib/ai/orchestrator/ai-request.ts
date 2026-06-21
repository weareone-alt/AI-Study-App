import type { AICompletionRequest } from "../ai-types";
import type { OrchestratorRequest } from "./ai-types";

export function buildCompletionRequest(
  req: OrchestratorRequest,
  model: string
): AICompletionRequest {
  return {
    model,
    systemPrompt: req.systemPrompt,
    userPrompt: req.userPrompt,
    maxTokens: req.maxTokens,
  };
}
