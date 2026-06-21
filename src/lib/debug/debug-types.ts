export type DebugLevel = "info" | "warning" | "error";

export interface DebugEvent {
  id: string;
  timestamp: string;
  level: DebugLevel;
  feature: string;
  stage?: string;
  message: string;
  details?: Record<string, unknown>;
  stack?: string;
  source?: string;
  durationMs?: number;
  sessionId?: string;
}
