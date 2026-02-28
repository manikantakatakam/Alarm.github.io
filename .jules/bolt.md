## 2025-05-14 - [Storage access in high-frequency loops]
**Learning:** In simple web apps with timers, frequently reading and parsing from `localStorage` in the timer loop (e.g., every second) is a significant CPU and memory bottleneck. In-memory caching with pre-parsed data significantly improves efficiency.
**Action:** Identify storage access (localStorage, IndexedDB) or expensive parsing (JSON.parse) inside high-frequency loops and implement a synchronized in-memory cache.
