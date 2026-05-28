## 2026-05-28 - O(1) Alarm Lookups via In-Memory Cache
**Learning:** The 'setTime' function, running every second, performed an O(N) scan of localStorage and parsed JSON on every tick. This created a significant performance bottleneck as the number of alarms grew.
**Action:** Implemented a synchronized Map-based cache ('alarmsCache') for O(1) lookups. Standardized time keys using a 'normalizeTime' helper to ensure consistency across initialization, addition, and lookup operations.

## 2026-05-28 - Optimized DOM Interaction
**Learning:** Re-rendering the entire alarm list on deletion or toggle (O(N)) caused unnecessary layout thrashing.
**Action:** Replaced full re-renders with direct DOM manipulation (closest('li').remove()) and targeted attribute selectors for icon toggling, achieving O(1) interaction performance.
