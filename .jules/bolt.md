## 2026-04-28 - O(N) LocalStorage lookup in high-frequency timer
**Learning:** In applications using `localStorage` for state, performing $O(N)$ iterations and $O(N)$ `JSON.parse()` calls within a high-frequency loop (like `setInterval` every second) creates a massive performance bottleneck as the data set grows. konstruktor.
**Action:** Use an in-memory cache (`alarmsCache`) synchronized with `localStorage` for $O(1)$ lookups. Ensure multi-tab consistency using the `window` 'storage' event.
