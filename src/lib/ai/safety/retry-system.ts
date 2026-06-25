import { logInfo, logWarning } from "@/lib/debug";

interface RetryOptions<T> {
  retries: number;
  fallback: () => T;
  label?: string;
}

export async function withRetry<T>(
  operation: () => Promise<T>,
  options: RetryOptions<T>
): Promise<{ data: T; retries: number; usedFallback: boolean; lastError: Error | null }> {
  const { retries, fallback, label = "operation" } = options;
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const data = await operation();

      if (attempt > 0) {
        logInfo("Retry", `${label} succeeded on attempt ${attempt + 1}`);
      }

      return { data, retries: attempt, usedFallback: false, lastError: null };
    } catch (e) {
      lastError = e instanceof Error ? e : new Error(String(e));

      logWarning("Retry", `${label} failed (attempt ${attempt + 1}/${retries + 1})`, {
        details: { error: lastError.message.slice(0, 100) },
      });

      if (attempt < retries) {
        const backoffMs = 1000 * (attempt + 1);
        await sleep(backoffMs);
      }
    }
  }

  logWarning("Retry", `${label} exhausted all ${retries + 1} attempts — using fallback`);

  return { data: fallback(), retries: retries + 1, usedFallback: true, lastError };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
