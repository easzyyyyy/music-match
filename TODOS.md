# 📋 TODOs - Music Match Project

## 🔥 CRITICAL COMPLEXITY

### ✅ [P0] A. Cache SwipeSession for /matches performance

**File**: `backend/routes/matches.js` (line ~175)
**Description**: Implement the SwipeSession cache system

-   The model already exists with scoreCache, isCacheValid(), getUnviewedProfilesByScore()
-   Will reduce response time from ~1200ms to ~50ms after first load
-   **Effort**: 4h
-   **Impact**: 🔴 Critical - Performance

---

### ✅ [P1] B. Optimize multiple Spotify API calls

**File**: `backend/lib/compatibilityScore.js` (line ~8)
**Description**: Currently 2 API calls per user for each compatibility calculation

-   With 100 users → 200 Spotify calls per matches page
-   **Possible solutions**:
    1. Cache music data in User model
    2. Background job for periodic refresh (weekly)
    3. Use SwipeSession scoreCache (linked to TODO A)
-   **Effort**: 2-3h (after cache implementation)
-   **Impact**: 🟡 Medium - Production performance

---

### ✅ [P3] C. Multiple useEffect for sync refs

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

### ✅ [P3] D. Business logic hidden in pre-save hook

**File**: `backend/models/Match.js` (line ~35)
**Description**: The overallStatus calculation is done automatically in pre-save hook

-   Hard to test, not obvious when reading route code
-   **Alternatives**:
    1. Explicit method: `match.calculateOverallStatus()`
    2. Mongoose virtual field
    3. Keep the hook but add unit tests
-   **Effort**: 2h
-   **Impact**: 🟢 Low - Works correctly
-   **Recommendation**: ⏸️ Add tests only

---

### ✅ [P3] E. Chat nomenclature consistency for /matches/confirmed

**File**: `backend/routes/matches.js` (line ~293)
**Description**: The `/matches/confirmed` endpoint is used to retrieve validated matches for chat

-   Frontend uses `fetchMatchesChats()` which calls this endpoint
-   **Proposal**: Rename to `/matches/chats` for semantic consistency
-   **Impact**: 🟢 Low - Developer UX improvement
-   **Effort**: 1h (endpoint change + frontend update)
-   **Recommendation**: ⏸️ Optional - nomenclature consistency

---

## 🐛 POTENTIAL BUGS

### ✅ [P1] A. Race condition on pagination

**File**: `frontend/components/SwipeContainer.tsx` (line ~128)
**Description**: 2 rapid swipes can bypass the prefetchInProgressRef flag

-   Flag set synchronously but loadMatches() async
-   **Solutions**:
    1. Debounce on handleIndexChange (200-300ms)
    2. Async mutex/semaphore
    3. React state instead of ref
    4. Deduplication in loadMatches()
-   **Effort**: 2h
-   **Impact**: 🟡 Medium - Rare but possible
-   **Recommendation**: ⚠️ Implement debounce

---

## 🗑️ DEAD CODE

### ✅ [P2] Unused SwipeSession model

**File**: `backend/models/SwipeSession.js`
**Description**: Complete model with methods, used only in reset-db.js

-   **Options**:
    1. ✅ Implement for cache (TODO A above)
    2. ❌ Delete completely
-   **Decision**: ⏳ Depends on cache implementation
-   **Effort**: 30min (deletion) or 4h (implementation)

---

## 📊 PRIORITIES SUMMARY

| Priority | File                  | TODO                          | Effort | Impact   |
| -------- | --------------------- | ----------------------------- | ------ | -------- |
| 🔴 P0    | matches.js            | Cache SwipeSession            | 4h     | Critical |
| 🟡 P1    | SwipeContainer.tsx    | Race condition                | 2h     | Medium   |
| 🟡 P1    | compatibilityScore.js | Optimize API calls            | 2h     | Medium   |
| 🟢 P3    | matches.js            | Chat nomenclature consistency | 1h     | Low      |
| 🟢 P3    | Match.js              | Tests for pre-save hook       | 2h     | Low      |

**Total critical effort (P0)**: ~4h
**Total recommended effort (P0-P3)**: ~9h

---

## 📝 Notes

-   All TODOs have been added in the source code with detailed explanations
-   Search for `TODO:` in the project to find them
-   Priorities are based on user impact and scalability
-   Recommendation: Start with P0 before production deployment
