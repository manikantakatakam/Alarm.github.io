## 2025-05-22 - O(N) to O(1) Alarm Lookup Optimization
**Learning:** High-frequency functions like `setInterval` (1s) shouldn't iterate over `localStorage` or DOM lists as it causes significant main-thread blocking and layout thrashing as the dataset grows. In-memory synchronization with `Map` provides near-instant lookups.
**Action:** Use a synchronized Map cache for all key-based lookups in high-frequency loops.
