## 2026-05-01 - [O(1) Time Lookup via In-Memory Cache]
**Learning:** High-frequency loops (like a 1s timer) that iterate through `localStorage` and perform `JSON.parse` can cause significant CPU overhead, especially as the number of stored items grows. A synchronized in-memory cache allows for $O(1)$ lookups and eliminates redundant parsing.
**Action:** Use an in-memory object (`alarmsCache`) to store parsed data from `localStorage`. Update the cache during all mutation operations (add, delete, toggle) and use the `window` 'storage' event to synchronize across multiple tabs.

## 2026-05-01 - [Targeted DOM Removal vs. Full Re-render]
**Learning:** Re-rendering a full list ($O(N)$ DOM operations) after deleting a single item is inefficient and can cause layout thrashing. Targeted removal of the specific element is $O(1)$ and much smoother.
**Action:** Use `element.closest('li').remove()` for deletion instead of clearing and re-populating the entire list container.
