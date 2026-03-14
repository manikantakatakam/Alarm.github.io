## 2026-03-14 - localStorage I/O in high-frequency loops
**Learning:** Accessing `localStorage` and parsing JSON inside a `setInterval` loop (even once per second) is a significant bottleneck, especially as the number of stored items grows. Under 100 alarms, `setTime` took ~0.21ms, but with an in-memory cache, it dropped to ~0.02ms.
**Action:** Always implement a synchronized in-memory cache for frequently accessed `localStorage` data that is used in timers or render loops.
