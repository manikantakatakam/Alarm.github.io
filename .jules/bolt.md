## 2025-05-15 - [Consistency in Caching and Persistence]
**Learning:** When implementing an in-memory cache synchronized with `localStorage`, ensure that all operations (add, delete, toggle) use the same normalized key format (e.g., via a `normalizeTime` helper). Inconsistent normalization causes lookup failures and potential runtime errors (e.g., `JSON.parse(null)`).
**Action:** Always implement a robust normalization layer during initialization and ensure all subsequent storage/cache interactions use it.

## 2025-05-15 - [Efficient DOM Manipulations]
**Learning:** Iterating through the entire DOM to find specific elements (like bell icons) is inefficient. Using targeted attribute selectors (e.g., `document.querySelector('[data-id="..."]')`) and direct DOM removal (e.g., `closest('li').remove()`) significantly reduces layout thrashing and improves UI responsiveness.
**Action:** Favor targeted attribute selectors and direct DOM manipulation over global loops and full re-renders.
