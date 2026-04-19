## 2026-04-19 - In-memory Caching for High-Frequency Loops
**Learning:** Performing `localStorage.getItem` and `JSON.parse` inside a 1-second `setInterval` loop is a major performance bottleneck, especially as the number of stored items grows. Pre-parsing data into a structured in-memory cache and using simple primitive comparisons can speed up the loop by over 100x.
**Action:** Always look for repeated I/O or parsing operations in timers or animation frames and implement a synchronized in-memory cache.
