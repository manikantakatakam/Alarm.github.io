## 2025-05-15 - Hot-loop caching for localStorage
**Learning:** In applications using 'setInterval' for high-frequency checks (e.g., once per second), repeated 'localStorage.getItem' and 'JSON.parse' calls create a significant performance bottleneck. In-memory caching with pre-parsed data can improve 'setTime' execution time by ~50x.
**Action:** Always implement a synchronized in-memory cache ('alarmsCache') for data that is read frequently but modified rarely, ensuring all mutation points (add, toggle, delete) refresh the cache.
