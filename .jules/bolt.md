## 2026-04-25 - O(1) Alarm Lookup Cache
**Learning:** The `setTime` function, executed every second, was performing an O(N) lookup in `localStorage`, parsing every item on each tick. This resulted in significant performance degradation as the number of alarms grew.
**Action:** Implement an in-memory `alarmsCache` that is populated once on initialization and kept in sync with `localStorage` mutations and cross-tab storage events. This reduces lookup complexity to O(1) and eliminates redundant JSON parsing.
