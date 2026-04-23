## 2025-05-14 - [O(1) Alarm Matching Cache]
**Learning:** High-frequency functions like `setInterval` timers are severely bottlenecked by $O(N)$ operations involving `localStorage` reads and `JSON.parse`. In this codebase, `setTime` was parsing every alarm every second.
**Action:** Implement an in-memory synchronized cache (`alarmsCache`) for $O(1)$ lookups. Use `String.padStart(2, '0')` for time component formatting to ensure cache key consistency. Sync cache using incremental updates for local actions and the `storage` event for multi-tab consistency.
