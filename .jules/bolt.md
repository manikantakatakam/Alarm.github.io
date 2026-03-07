## 2025-05-14 - Redundant Storage Access in High-Frequency Loops
**Learning:** In vanilla JS apps, repeated `localStorage` reads and `JSON.parse` calls inside a `setInterval` (especially at 1Hz) create unnecessary overhead that scales with the number of stored items. Additionally, string operations like `.split()` inside the same loop add micro-latency.
**Action:** Implement an in-memory cache (`alarmsCache`) that stays synchronized with `localStorage`. Pre-calculate data (like `timeArray`) during cache population to minimize work done in the high-frequency loop.

## 2025-05-14 - Global DOM Queries for Targeted Updates
**Learning:** Using `querySelectorAll` to find a specific element by attribute in a loop is less efficient than using a targeted attribute selector (`document.querySelector('[data-id="..."]')`).
**Action:** Use attribute selectors for direct access to DOM elements identified by data attributes.
