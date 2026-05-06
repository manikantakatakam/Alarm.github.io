## 2025-05-14 - [Cache lookup normalization and legacy migration]
**Learning:** Using an in-memory cache for O(1) lookups during high-frequency intervals (like `setInterval` every 1s) significantly improves performance, but it is sensitive to string format mismatches. If the lookup key (e.g., "01:05:08") is normalized while legacy `localStorage` keys are not (e.g., "1:5:8"), the lookup will fail and can cause runtime errors if the code expects a match.
**Action:** Always implement a normalization helper and a migration step during initialization to ensure all existing data in `localStorage` matches the expected cache key format.

## 2025-05-14 - [Direct DOM manipulation vs. full re-render]
**Learning:** Calling a full `renderList()` function after a single item deletion causes unnecessary layout thrashing and re-parsing of `localStorage`.
**Action:** Prefer targeted DOM updates, such as `element.closest('li').remove()`, to keep the UI in sync with the state while minimizing browser work.
