## 2025-05-14 - O(1) Alarm Lookup with in-memory Cache
**Learning:** Iterating through `localStorage` every second in `setTime` creates a performance bottleneck (O(N)), especially if other data is stored. A synchronized in-memory `Map` (`alarmsCache`) allows O(1) lookups and significantly reduces main-thread work.
**Action:** Use a `Map` to cache frequently accessed `localStorage` data and keep it in sync during all CRUD operations.

## 2025-05-14 - Playwright and Hidden Elements
**Learning:** Automated tests must account for the '.off' class, which applies 'display: none'. When using `wait_for_selector` for elements that should disappear via this class, the `state="hidden"` argument is required for reliability.
**Action:** Use `state="hidden"` in Playwright when waiting for elements to "disappear" via CSS classes that apply `display: none`.
