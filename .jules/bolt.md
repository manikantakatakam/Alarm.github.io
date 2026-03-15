## 2026-03-15 - Frequent localStorage reads in hot path
**Learning:** Accessing `localStorage` and parsing JSON every second (in `setTime`) scales poorly with the number of alarms and blocks the main thread unnecessarily.
**Action:** Implement an in-memory synchronized cache (`alarmsCache`) and pre-split/pre-parse data to minimize work in high-frequency loops.
