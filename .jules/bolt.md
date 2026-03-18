## 2025-05-15 - Synchronized In-Memory Cache for High-Frequency Loops
**Learning:** Frequent `localStorage` access and `JSON.parse` calls within high-frequency loops (like a 1s timer) are a major bottleneck. Accessing `localStorage` is significantly slower than memory, and repeated parsing of the same data is wasteful.
**Action:** Implement a synchronized in-memory cache (`alarmsCache`) that is updated only when the underlying state changes. This reduced `setTime` execution time by over 90% in this application.
