export interface RetryOptions { retries?: number; minDelay?: number; maxDelay?: number; factor?: number; jitter?: boolean; signal?: AbortSignal; shouldRetry?: (err: any, attempt: number) => boolean; onRetry?: (err: any, attempt: number, waitMs: number) => void }
export function retry<T>(fn: (attempt: number) => Promise<T> | T, opts?: RetryOptions): Promise<T>;
export function wrap<A extends any[], T>(fn: (...a: A) => Promise<T>, opts?: RetryOptions): (...a: A) => Promise<T>;
export function isRetryable(err: any): boolean;
export function retryAfterMs(err: any): number | undefined;
export default retry;
