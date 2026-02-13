export interface RetryOptions {
  maxAttempts: number;
  initialDelayMs: number;
  maxDelayMs: number;
  backoffMultiplier: number;
  retryableErrors?: (error: unknown) => boolean;
}

const defaultOptions: RetryOptions = {
  maxAttempts: 3,
  initialDelayMs: 1000,
  maxDelayMs: 10000,
  backoffMultiplier: 2,
};

const isRetryableError = (error: unknown): boolean => {
  if (error && typeof error === 'object') {
    const err = error as { status?: number; code?: string };
    // Retry on rate limits, timeouts, and server errors
    return (
      err.status === 429 ||
      err.status === 503 ||
      err.status === 504 ||
      err.code === 'ECONNRESET' ||
      err.code === 'ETIMEDOUT'
    );
  }
  return false;
};

export async function withRetry<T>(
  fn: () => Promise<T>,
  options: Partial<RetryOptions> = {}
): Promise<T> {
  const opts = { ...defaultOptions, ...options };
  const retryable = opts.retryableErrors || isRetryableError;

  let lastError: unknown;
  let delay = opts.initialDelayMs;

  for (let attempt = 1; attempt <= opts.maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (attempt === opts.maxAttempts || !retryable(error)) {
        throw error;
      }

      console.warn(
        `Retry attempt ${attempt}/${opts.maxAttempts} after ${delay}ms delay`,
        error instanceof Error ? error.message : 'Unknown error'
      );

      await sleep(delay);
      delay = Math.min(delay * opts.backoffMultiplier, opts.maxDelayMs);
    }
  }

  throw lastError;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function batchArray<T>(array: T[], batchSize: number): T[][] {
  const batches: T[][] = [];
  for (let i = 0; i < array.length; i += batchSize) {
    batches.push(array.slice(i, i + batchSize));
  }
  return batches;
}
