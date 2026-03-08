# Bolt's Journal - Critical Learnings Only

## 2025-05-14 - Initial Performance Audit
**Learning:** Frequent `localStorage` access and `JSON.parse` inside `setInterval(..., 1000)` creates unnecessary overhead and potential UI jank, especially as the number of alarms grows. Pre-splitting time strings also avoids redundant work during matching.
**Action:** Implement `alarmsCache` with pre-processed `timeArray` to move heavy lifting out of the main loop.
