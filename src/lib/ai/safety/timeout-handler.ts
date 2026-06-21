const DEFAULT_TIMEOUT_MS = 30000;

export async function withTimeout<T>(
  operation: Promise<T>,
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
  label: string = "operation"
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`${label} timed out after ${timeoutMs}ms`));
    }, timeoutMs);
  });

  try {
    return await Promise.race([operation, timeout]);
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}
