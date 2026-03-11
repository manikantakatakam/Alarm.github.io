## 2024-05-14 - Redundant Storage Access and DOM Scans
**Learning:** Accessing `localStorage` and parsing JSON inside a 1s `setInterval` is inefficient, especially as the number of alarms grows. Similarly, using `querySelectorAll` to find elements by an ID stored in a data attribute is O(N) when O(1) targeted lookups are possible.
**Action:** Implement an in-memory `alarmsCache` for the timer loop and use targeted attribute selectors (e.g., `[data-id="..."]`) for DOM updates.
