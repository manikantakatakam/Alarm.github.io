## 2025-05-14 - [LocalStorage O(N) Bottleneck]
**Learning:** High-frequency (1s) iteration over `localStorage` with `JSON.parse` creates a significant performance bottleneck as the number of alarms grows. Additionally, the codebase shares `localStorage` with other applications (IMDb), necessitating robust filtering.
**Action:** Implement an in-memory `Map` cache for O(1) lookups and use a `normalizeTime` helper to ensure consistent keys across different time string formats.
