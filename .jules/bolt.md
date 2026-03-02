## 2025-05-14 - [In-memory cache for high-frequency checks]
**Learning:** Frequent localStorage reads and JSON.parse calls within a setInterval(..., 1000) loop create a significant performance bottleneck, especially as the number of stored items grows. Pre-parsing data and storing it in a synchronized in-memory cache reduces CPU usage and eliminates redundant disk I/O.
**Action:** Always prefer an in-memory synchronized cache over direct localStorage access for operations that run on every frame or at high frequencies.
