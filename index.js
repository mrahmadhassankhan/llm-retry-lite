const sleep = (ms, signal) => new Promise((res, rej) => {
  if (signal?.aborted) return rej(signal.reason ?? new Error('Aborted'));
  const t = setTimeout(() => { signal?.removeEventListener('abort', ab); res(); }, ms);
  const ab = () => { clearTimeout(t); rej(signal.reason ?? new Error('Aborted')); };
  signal?.addEventListener('abort', ab, { once: true });
});
// Default: retry network errors, 408, 409, 425, 429 and 5xx. Never retry other 4xx.
export function isRetryable(err) {
  const s = err?.status ?? err?.statusCode ?? err?.response?.status;
  if (typeof s === 'number') return s === 408 || s === 409 || s === 425 || s === 429 || s >= 500;
  const c = err?.code; if (c && /^(ECONNRESET|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|ENOTFOUND|EPIPE|UND_ERR_.*)$/.test(c)) return true;
  return err?.name === 'TypeError' || err?.name === 'FetchError' || err?.name === 'TimeoutError';
}
// Seconds or HTTP date from a Retry-After header (Headers object or plain object) on err.headers / err.response.headers.
export function retryAfterMs(err) {
  const h = err?.headers ?? err?.response?.headers; if (!h) return undefined;
  const v = typeof h.get === 'function' ? h.get('retry-after') : (h['retry-after'] ?? h['Retry-After']); if (v == null) return undefined;
  if (/^\d+(\.\d+)?$/.test(String(v))) return Number(v) * 1000;
  const d = Date.parse(v); return Number.isNaN(d) ? undefined : Math.max(0, d - Date.now());
}
export async function retry(fn, { retries = 3, minDelay = 500, maxDelay = 30000, factor = 2, jitter = true, signal, shouldRetry = isRetryable, onRetry } = {}) {
  let attempt = 0;
  for (;;) {
    try { return await fn(attempt); } catch (err) {
      if (attempt >= retries || signal?.aborted || !shouldRetry(err, attempt)) throw err;
      let wait = Math.min(maxDelay, minDelay * factor ** attempt);
      if (jitter) wait = Math.random() * wait * 0.5 + wait * 0.5;
      const ra = retryAfterMs(err); if (ra !== undefined) wait = Math.min(Math.max(wait, ra), maxDelay);
      attempt++; onRetry?.(err, attempt, wait);
      await sleep(wait, signal);
    }
  }
}
export const wrap = (fn, opts) => (...args) => retry(() => fn(...args), opts);
export default retry;
