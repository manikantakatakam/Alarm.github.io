## 2026-05-04 - [O(N) localStorage search in high-frequency interval]
**Learning:** Iterating through `localStorage` and calling `JSON.parse` inside a `setInterval` (1000ms) creates a linear performance bottleneck that scales poorly with the number of alarms. With 1000 alarms, `setTime` execution jumped to ~230ms per second.
**Action:** Implement an in-memory `alarmsCache` synchronized with `localStorage` to allow O(1) lookups. Normalize keys (time strings) on input to ensure cache hits.
