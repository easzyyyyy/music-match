# 📋 TODOs - Music Match Project

## 🔥 CRITICAL COMPLEXITY

### 🟡 [P1] Optimize API calls in compatibilityScore.js

**File**: `backend/lib/compatibilityScore.js`
**Description**: Optimize Spotify API calls and data processing

-   Current: Fetches all data for each compatibility calculation
-   Potential optimizations:
  - Batch API calls for multiple users
  - Pre-compute genre similarities
  - Cache intermediate calculations
-   **Effort**: 2h
-   **Impact**: 🟡 Medium - Performance

---

### 🟢 [P3] Multiple useEffect for sync refs

**File**: `frontend/components/SwipeContainer.tsx` (line ~37)
**Description**: 3 separate useEffect to synchronize refs with state

-   Necessary to avoid stale closures with rn-swiper-list
-   **Alternatives**:
    1. useReducer to manage all state
    2. Change swiper library
    3. Keep as is - stable and well-documented solution
-   **Effort**: 4h (if refactoring)
-   **Impact**: 🟢 Low - Works correctly
-   **Recommendation**: ⏸️ Keep as is

---

## 📊 PRIORITIES SUMMARY

| Priority | File                  | TODO               | Effort | Impact   |
| -------- | --------------------- | ------------------ | ------ | -------- |
| 🟡 P1    | compatibilityScore.js | Optimize API calls | 2h     | Medium   |
| 🟢 P3    | SwipeContainer.tsx    | useEffect sync     | 4h     | Low      |

**Total recommended effort**: ~6h

---

## 📝 Notes

-   ✅ **Cache Redis implémenté** : Performances optimales (~1000ms → ~50ms)
-   All TODOs have been added in the source code with detailed explanations
-   Search for `TODO:` in the project to find them
-   Priorities are based on user impact and scalability
