## 2026-03-12 - Synchronized In-Memory Cache for setInterval Loops
**Learning:** Frequent `localStorage.getItem` and `JSON.parse` calls inside a 1Hz `setInterval` loop create unnecessary I/O and CPU overhead. Even small objects can cause performance degradation on low-end devices when processed every second.
**Action:** Implement an in-memory cache (`alarmsCache`) that is populated once at startup and kept in sync with CRUD operations. Pre-split time components into a `timeArray` of numbers to avoid repeated string operations and type coercion during time matching.
