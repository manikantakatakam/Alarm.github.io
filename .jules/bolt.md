## 2024-05-23 - Alarm Matching Optimization
**Learning:** Frequent localStorage reads and JSON.parse calls within a high-frequency loop (1s setInterval) create a significant performance bottleneck.
**Action:** Implement an in-memory cache synchronized with localStorage and pre-split time strings into arrays to further optimize matching logic.
