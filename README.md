# llm-retry-lite

Retry flaky LLM and API calls with exponential backoff, jitter, Retry-After support and AbortSignal. Zero dependencies.

Zero dependencies. ESM, with TypeScript types. Node 18+.

```sh
npm install llm-retry-lite
```

## Usage

```js
import retry, { wrap } from "llm-retry-lite";

const answer = await retry(() => callModel(prompt), {
  retries: 4, minDelay: 500, maxDelay: 30000,
  onRetry: (err, attempt, waitMs) => console.log(`retry ${attempt} in ${waitMs}ms`),
});

const safeCall = wrap(callModel, { retries: 3 });   // reusable version
// Retries network errors, 408, 409, 425, 429 and 5xx. Honors the Retry-After header. Never retries other 4xx.
```

## License

MIT, by Ahmad Hassan Khan (Hassan AI Labs).
