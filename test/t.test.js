import test from 'node:test'; import assert from 'node:assert/strict'; import retry, { isRetryable, retryAfterMs, wrap } from '../index.js';
const fast = { minDelay: 1, maxDelay: 5, jitter: false };
test('succeeds after failures', async () => { let n = 0; const r = await retry(() => { if (++n < 3) throw Object.assign(new Error('x'), { status: 503 }); return 'ok'; }, fast); assert.equal(r, 'ok'); assert.equal(n, 3); });
test('gives up', async () => { let n = 0; await assert.rejects(retry(() => { n++; throw Object.assign(new Error('x'), { status: 500 }); }, { ...fast, retries: 2 })); assert.equal(n, 3); });
test('no retry on 400', async () => { let n = 0; await assert.rejects(retry(() => { n++; throw Object.assign(new Error('bad'), { status: 400 }); }, fast)); assert.equal(n, 1); });
test('isRetryable', () => { assert.ok(isRetryable({ status: 429 })); assert.ok(!isRetryable({ status: 401 })); assert.ok(isRetryable({ code: 'ECONNRESET' })); });
test('retry-after', () => { assert.equal(retryAfterMs({ headers: { 'retry-after': '2' } }), 2000); assert.equal(retryAfterMs({ headers: new Headers({ 'retry-after': '1' }) }), 1000); assert.equal(retryAfterMs({}), undefined); });
test('onRetry + abort', async () => { const ac = new AbortController(); let seen = 0; const p = retry(() => { throw Object.assign(new Error('x'), { status: 500 }); }, { minDelay: 1000, maxDelay: 1000, jitter: false, signal: ac.signal, onRetry: () => { seen++; setTimeout(() => ac.abort(), 5); } }); await assert.rejects(p); assert.equal(seen, 1); });
test('wrap', async () => { let n = 0; const f = wrap(async (a) => { if (++n < 2) throw Object.assign(new Error(), { status: 502 }); return a * 2; }, fast); assert.equal(await f(4), 8); });
