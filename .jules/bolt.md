## 2025-05-15 - Optimizing high-frequency localStorage reads
**Learning:** In a simple web application with a 1-second update interval, repeatedly reading and parsing JSON from `localStorage` within the loop becomes a significant performance bottleneck as the number of stored items grows. Synchronizing an in-memory cache with `localStorage` and pre-parsing data (like splitting time strings) drastically reduces CPU and I/O overhead.
**Action:** Always check for high-frequency loops that access `localStorage` and implement an in-memory cache for those paths.
