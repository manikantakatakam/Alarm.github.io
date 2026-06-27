## 2025-05-14 - O(1) Alarm Lookup in setTime
**Learning:** The `setTime` function, which runs every second, was performing an O(N) scan of `localStorage` on every tick. This is inefficient as the number of alarms grows. By implementing an in-memory `Map` synchronized with `localStorage`, lookups become O(1).
**Action:** Use in-memory caches (like `Map`) for high-frequency lookup operations that would otherwise hit slow storage or require iteration. Ensure the cache is always synchronized with the underlying data source.
