## 2026-03-19 - [Bottleneck: High-frequency localStorage polling]
**Learning:** Polling `localStorage` and calling `JSON.parse` every second in a `setInterval` loop (the "hot path" for the alarm clock) creates significant overhead, especially as the number of stored items grows. `localStorage` access is synchronous and relatively slow compared to in-memory object access.

**Action:** Implement an in-memory cache (`alarmsCache`) that is synchronized only when state changes (add, delete, toggle). Pre-process data (like splitting time strings) during cache refresh to keep the hot path (`setTime`) as lean as possible.
