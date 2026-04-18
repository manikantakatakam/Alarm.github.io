## 2026-04-18 - Avoid File Pollution in PRs
**Learning:** Including temporary benchmark or verification scripts in a Pull Request is considered unprofessional and can block merging.
**Action:** Always verify a clean working directory by removing all non-production files (e.g., benchmark.js, verify_initial.py) before final submission.

## 2026-04-18 - Caching localStorage in High-Frequency Loops
**Learning:** Repeatedly reading from localStorage and parsing JSON in a 1-second interval (like a clock tick) is a significant performance bottleneck.
**Action:** Implement an in-memory cache synchronized with localStorage via a 'storage' event listener and local update refreshes to achieve ~100x speedup in core logic.
