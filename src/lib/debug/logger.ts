import type { DebugEvent, DebugLevel } from "./debug-types";

const MAX_EVENTS = 100;
const buffer: DebugEvent[] = [];

const SENSITIVE_KEYS = [
  "apiKey",
  "api_key",
  "token",
  "secret",
  "password",
  "sourceText",
  "text",
  "content",
];

function isDev(): boolean {
  return process.env.NODE_ENV !== "production";
}

function sanitize(
  details: Record<string, unknown> | undefined
): Record<string, unknown> | undefined {
  if (!details) return undefined;

  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(details)) {
    if (SENSITIVE_KEYS.includes(key)) {
      cleaned[key] =
        typeof value === "string"
          ? `[redacted ${value.length} chars]`
          : "[redacted]";
    } else if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      cleaned[key] = sanitize(value as Record<string, unknown>);
    } else {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

function createEvent(
  level: DebugLevel,
  feature: string,
  message: string,
  options?: {
    stage?: string;
    details?: Record<string, unknown>;
    stack?: string;
    source?: string;
    durationMs?: number;
    sessionId?: string;
  }
): DebugEvent {
  return {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    level,
    feature,
    message,
    stage: options?.stage,
    details: sanitize(options?.details),
    stack: options?.stack,
    source: options?.source,
    durationMs: options?.durationMs,
    sessionId: options?.sessionId,
  };
}

function pushEvent(event: DebugEvent): void {
  buffer.push(event);
  if (buffer.length > MAX_EVENTS) {
    buffer.shift();
  }

  if (isDev()) {
    const prefix = `[${event.level.toUpperCase()}] [${event.feature}]`;
    const stage = event.stage ? ` (${event.stage})` : "";
    const duration = event.durationMs != null ? ` ${event.durationMs}ms` : "";
    const line = `${prefix}${stage} ${event.message}${duration}`;

    switch (event.level) {
      case "error":
        console.error(line, event.details ?? "");
        break;
      case "warning":
        console.warn(line, event.details ?? "");
        break;
      default:
        console.log(line, event.details ?? "");
    }
  }
}

export function logInfo(
  feature: string,
  message: string,
  options?: {
    stage?: string;
    details?: Record<string, unknown>;
    source?: string;
    durationMs?: number;
    sessionId?: string;
  }
): void {
  pushEvent(createEvent("info", feature, message, options));
}

export function logWarning(
  feature: string,
  message: string,
  options?: {
    stage?: string;
    details?: Record<string, unknown>;
    source?: string;
    durationMs?: number;
    sessionId?: string;
  }
): void {
  pushEvent(createEvent("warning", feature, message, options));
}

export function logError(
  feature: string,
  message: string,
  options?: {
    stage?: string;
    details?: Record<string, unknown>;
    stack?: string;
    source?: string;
    durationMs?: number;
    sessionId?: string;
  }
): void {
  pushEvent(createEvent("error", feature, message, options));
}

export function logAIEvent(options: {
  feature: string;
  stage?: string;
  message: string;
  details?: Record<string, unknown>;
  durationMs?: number;
}): void {
  pushEvent(
    createEvent("info", options.feature, options.message, {
      stage: options.stage,
      details: options.details,
      durationMs: options.durationMs,
      source: "ai-pipeline",
    })
  );
}

export function getRecentEvents(count?: number): DebugEvent[] {
  const n = count ?? MAX_EVENTS;
  return buffer.slice(-n);
}

export function clearEvents(): void {
  buffer.length = 0;
}
