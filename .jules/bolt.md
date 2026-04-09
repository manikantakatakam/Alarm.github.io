## 2026-04-09 - LocalStorage and JSON.parse bottleneck in hot paths
**Learning:** Iterating over `localStorage` and calling `JSON.parse` in a 1-second interval loop is expensive, especially when `localStorage` is shared with other integrations (e.g., IMDb) which increases the iteration count.
**Action:** Implement a synchronized in-memory cache for frequently accessed `localStorage` data in high-frequency loops. Pre-process/parse data during cache population to minimize work in the hot path.
