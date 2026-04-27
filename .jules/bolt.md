## 2026-04-27 - O(1) Alarm Lookup Optimization
**Learning:** High-frequency timers (like 1s intervals) that iterate over `localStorage` can cause significant main-thread jank as storage size grows (O(N) where N is total storage items). Syncing an in-memory cache on mutation events provides a massive speedup (O(1) lookup).
**Action:** Use a synchronized in-memory object cache for frequently accessed `localStorage` data in performance-critical loops.
