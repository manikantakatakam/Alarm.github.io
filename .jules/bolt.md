## 2025-05-14 - Initial Performance Audit
**Learning:** Frequent localStorage reads and JSON.parse/string split operations inside a 1s setInterval loop (setTime) can become a bottleneck as the number of alarms grows. Additionally, DOM lookups using querySelectorAll and manual looping for specific elements (toggleBell_icon) are inefficient compared to targeted attribute selectors.
**Action:** Implement an in-memory cache for alarms to avoid redundant localStorage and string processing. Use targeted CSS attribute selectors for O(1) DOM updates.
