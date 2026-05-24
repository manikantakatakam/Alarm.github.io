## 2026-05-24 - O(N) to O(1) Alarm Lookup Optimization
**Learning:** High-frequency intervals (like a 1s clock tick) performing O(N) localStorage scans and JSON parsing create significant main-thread pressure as the number of items grows. An in-memory Map synchronized with storage provides instant lookups.
**Action:** Always prefer a synchronized in-memory cache for frequently accessed storage data in performance-critical paths.

## 2026-05-24 - Safe Storage Migration
**Learning:** Iterating over localStorage.key(i) while simultaneously removing/adding items during key normalization leads to index shifting and missed entries.
**Action:** Collect all localStorage keys into a static array before iterating if the loop involves modifying the storage keys.
