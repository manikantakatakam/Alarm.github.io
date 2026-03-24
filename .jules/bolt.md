## 2025-05-15 - In-memory cache for frequently accessed localStorage data
**Learning:** Frequent `localStorage.getItem` and `JSON.parse` calls inside a 1s `setInterval` loop are a significant performance bottleneck, especially as the number of stored items increases.
**Action:** Implement an in-memory cache (`alarmsCache`) that is synchronized with `localStorage` only when data is added, deleted, or modified. Pre-split/pre-parse complex data (like time strings) during cache population to further optimize the comparison logic in the timer loop.

## 2025-05-15 - Targeted DOM selection vs. global querySelectorAll
**Learning:** Using `querySelectorAll` with a loop to find an element by a data attribute is O(n).
**Action:** Use targeted attribute selectors like `document.querySelector(\`.bi-bell-fill[data-id="${pass}"]\`)` for O(1) DOM access when the unique identifier is known.
