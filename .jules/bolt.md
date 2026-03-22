## 2024-05-24 - setTime performance bottleneck
**Learning:** The `setTime` function, running every second, was performing O(N) operations involving `localStorage` reads and `JSON.parse` on every item. This is extremely inefficient as the number of alarms grows.
**Action:** Implement an in-memory `alarmsCache` that is updated only when `localStorage` changes. Pre-split time strings into components during cache population to avoid repetitive string operations in the timer loop.

## 2024-05-24 - Targeted DOM access
**Learning:** Global `querySelectorAll` and loops for toggling specific icons (like bells) are inefficient compared to targeted attribute selectors.
**Action:** Use `document.querySelector(\`[data-id="${id}"].class\`)` to directly access the element of interest.
