## 2026-04-29 - [Optimized O(N) Alarm Lookup]
**Learning:** High-frequency timers (setInterval 1s) that iterate and parse the entire localStorage are a major performance bottleneck, especially as the data grows (O(N) vs O(1)).
**Action:** Implement an in-memory cache (hash map) synchronized with storage actions and the 'storage' event to keep lookups at O(1) in the main loop.
