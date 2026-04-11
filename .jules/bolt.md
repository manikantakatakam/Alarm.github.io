## 2026-04-11 - Synchronized In-Memory Cache for High-Frequency Loops
**Learning:** In applications using `localStorage` for state, performing `getItem` and `JSON.parse` inside a high-frequency loop (like `setInterval` every second) creates significant overhead. In this app, it took ~0.47ms for 100 alarms.
**Action:** Implement an in-memory cache (`alarmsCache`) and synchronize it with `localStorage` only when mutations occur (Add, Delete, Toggle). Pre-split data (like time strings) during cache population to further optimize the hot path. Use the `storage` event to synchronize across tabs.
