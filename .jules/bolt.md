## 2026-04-26 - [Mocked localStorage.key performance]
**Learning:** In Node.js benchmark mocks, an implementation of `localStorage.key(i)` that calls `Object.keys()` internally within a loop creates O(N²) complexity. This can cause benchmarks to hang or timeout when dealing with large datasets (e.g., 1000 items), leading to false impressions of the application's actual performance.
**Action:** Use a more efficient mock for `localStorage` in Node.js benchmarks, or avoid relying on `key(i)` in performance-critical loops in the actual application code by using an in-memory cache.
