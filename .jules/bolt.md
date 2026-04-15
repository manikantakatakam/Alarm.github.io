## 2025-05-14 - Optimized alarm matching with in-memory cache
**Learning:** High-frequency timers (setInterval 1s) that perform synchronous `localStorage` reads and `JSON.parse` on every tick can significantly impact performance as the number of stored items grows. Pre-calculating/parsing data into an in-memory cache provides massive speedups (~500x in benchmarks).
**Action:** Use a synchronized in-memory cache for frequently accessed `localStorage` data in performance-critical loops. Ensure synchronization via `storage` event listeners for multi-tab consistency.
