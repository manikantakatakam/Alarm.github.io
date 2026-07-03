## 2025-05-14 - O(N) localStorage iteration in high-frequency loop
**Learning:** Iterating over `localStorage` and parsing JSON in a `setInterval(..., 1000)` loop causes significant performance degradation as the number of items increases (O(N) complexity).
**Action:** Implement an in-memory cache (`Map`) for O(1) lookups and use a normalization helper to ensure key consistency.
