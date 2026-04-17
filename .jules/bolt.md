## 2025-05-15 - Redundant localStorage access in high-frequency interval
**Learning:** In vanilla JS apps using `localStorage` as a primary store, iterating over `localStorage` and calling `JSON.parse` inside a 1s `setInterval` is a significant performance bottleneck as the number of items grows. In-memory caching with pre-parsed data provides a massive speedup (~400x in this case).
**Action:** Always look for `localStorage` access patterns in loops or high-frequency intervals and implement an in-memory cache synchronized with the store.
