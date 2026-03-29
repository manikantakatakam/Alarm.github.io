## 2024-11-20 - Frequent LocalStorage Reads in Timers
**Learning:** Frequent `localStorage` reads and `JSON.parse` operations in high-frequency loops (like `setInterval` every second) cause significant performance overhead. This is exacerbated when combined with string splitting on each iteration.
**Action:** Implement an in-memory cache (`alarmsCache`) to store pre-parsed and pre-processed alarm data. Synchronize the cache only when the underlying state changes.
