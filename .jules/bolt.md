## 2024-05-24 - Optimization of high-frequency loops
**Learning:** In applications using `setInterval` for real-time checks (like an alarm clock), performing I/O (`localStorage`) and expensive parsing (`JSON.parse`, `.split()`) inside the loop is a major performance bottleneck that scales poorly with data size.
**Action:** Implement an in-memory cache that is synchronized only when the underlying data changes. Pre-process and structure the cached data to minimize work during the high-frequency check.
