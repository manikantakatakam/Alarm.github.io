## 2026-03-16 - Expensive I/O and JSON parsing in 1Hz loop
**Learning:** Reading from `localStorage` and performing `JSON.parse` in a `setInterval(..., 1000)` loop creates unnecessary CPU and I/O overhead, especially when the storage is shared with other applications (e.g., IMDb data) causing redundant filtering.
**Action:** Implement an in-memory cache that is updated only when the underlying data source changes. Pre-process and normalize data (like splitting time strings) during cache population to minimize work in the hot path.
