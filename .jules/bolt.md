## 2026-06-20 - [O(1) Alarm Lookups and DOM Manipulation]
**Learning:** High-frequency functions like `setInterval` (`setTime`) suffer from O(N) `localStorage` iteration and string parsing bottlenecks. Targeted DOM removal (O(1)) is significantly faster than full list re-renders (O(N)) for interactive elements.
**Action:** Use an in-memory Map (`alarmsCache`) for O(1) lookups in high-frequency loops. Avoid `JSON.parse` and `localStorage.key()` inside intervals.
