# Client-Side Local Cache Implementation

## Overview

This implementation adds a client-side local cache system for chats and matches in the Music Match application. Data is loaded at app startup and updated asynchronously.

## Architecture

### Enhanced UserContext

The `UserContext` has been enhanced to manage:

-   **Chats**: List of conversations with real-time updates via Firebase
-   **Matches**: List of potential profiles for swiping

### Added Types

```typescript
export type Chat = {
    _id: string;
    firebaseChatId: string;
    participants: {
        _id: string;
        username: string;
        avatar: string;
        spotifyId: string;
    }[];
    lastMessage: string | null;
    lastMessageAt: string;
    unreadCount: number;
    createdAt: string;
    updatedAt: string;
};
```

### New Context Methods

-   **`updateUser(updates: Partial<SpotifyUser>)`**: Updates the current user's data
-   **`updateChat(chatId: string, updates: Partial<Chat>)`**: Updates a specific chat (for Firebase real-time updates)
-   **`removeMatch(userId: string)`**: Removes a match from the cache (called after swiping)
-   **`refreshChats()`**: Refreshes the chat list from the backend API
-   **`refreshMatches(pageSize?: number)`**: Refreshes the match list from the backend API

## Data Flow

### At Application Startup

1. **Initial Load** (`loadUserData` in UserContext):

    - Fetch user profile
    - Fetch top tracks and artists
    - `setLoading(false)` immediately after
    - **Asynchronous** loading of chats and matches in the background

2. **Benefits**:
    - User sees their profile quickly
    - Chats and matches load without blocking the UI
    - Cache available for all pages

### Chat Page (`/app/chat/index.tsx`)

**Before**:

-   Local state (`useState`) for chats
-   API call on component mount
-   Manual loading/error handling

**After**:

-   Uses `chats` directly from context
-   Calls `refreshChats()` when page is focused
-   Cache is already available (instant loading)
-   Asynchronous update in the background

```typescript
const { user, chats, loading, error, updateChat, refreshChats } = useUser();

useEffect(() => {
    refreshChats(); // Async update
}, []);
```

### SwipeContainer (`/components/SwipeContainer.tsx`)

**Before**:

-   Loading matches on mount
-   No persistent cache
-   No cache synchronization on swipe

**After**:

-   Initializes cards from cache (`matches` from context)
-   Only makes an API call if cache is empty
-   Updates cache during initial load
-   **Removes swiped users from cache** to maintain consistency

```typescript
const { matches, refreshMatches, removeMatch } = useUser();

// Initialize from cache
useEffect(() => {
    if (matches.length > 0 && cards.length === 0) {
        setCards(matches);
        setLoading(false);
    }
}, [matches, cards.length]);

// API call only if cache is empty
useEffect(() => {
    if (matches.length === 0) {
        loadMatches(true);
    }
}, []);

// Remove from cache after swipe
const handleSwipeRight = async (cardIndex: number) => {
    const card = cardsRef.current[cardIndex];
    if (!card) return;

    try {
        await recordSwipe(card.userId, 'right');
        removeMatch(card.userId); // Keep cache in sync
    } catch (err) {
        console.error('Error recording swipe right:', err);
    }
};
```

## Benefits

### Performance

-   ✅ Instant display of cached data
-   ✅ Reduction of redundant API calls
-   ✅ Non-blocking loading at startup
-   ✅ Cache automatically synchronized with user actions

### User Experience

-   ✅ Smooth navigation between pages
-   ✅ No visible data reloading
-   ✅ Background updates
-   ✅ No duplicate profiles after navigation

### Maintainability

-   ✅ Single source of truth for data
-   ✅ Centralized logic in UserContext
-   ✅ Reusable throughout the application
-   ✅ Consistent state management

## Real-Time Updates

### Chats

Chats continue to receive real-time updates via Firebase thanks to the `updateChat()` method:

```typescript
subscribeToChatMetadata(chat.firebaseChatId, (data) => {
    updateChat(chat.firebaseChatId, {
        lastMessage: data?.lastMessage,
        lastMessageAt: data?.lastMessageAt?.toDate?.()?.toISOString(),
        unreadCount: data?.unreadCount?.[user._id] || 0,
    });
});
```

### Matches

Matches are automatically removed from the cache when swiped, ensuring consistency:

```typescript
// In SwipeContainer
await recordSwipe(card.userId, direction);
removeMatch(card.userId); // Immediate cache update
```

## Cache Synchronization

The cache is kept in sync with user actions through the following mechanisms:

### On Swipe (Left or Right)

1. User swipes on a profile
2. Backend API call to record the swipe
3. On success, `removeMatch(userId)` is called
4. The match is removed from the global cache
5. If user navigates away and returns, the swiped profile won't reappear

### On Page Focus

-   Chat page calls `refreshChats()` to get latest data
-   Swipe page uses cached matches or fetches if empty

### On App Startup

-   User profile loads first (blocking)
-   Chats and matches load asynchronously (non-blocking)

## Current Limitations

1. **Match Pagination**: The cache only stores the first page. Subsequent pages are added locally in `SwipeContainer` but not in the global context.

2. **Cache Invalidation**: No automatic time-based invalidation. The cache is updated:

    - At app startup
    - On explicit request (`refreshChats()`, `refreshMatches()`)
    - On user action (swipe → `removeMatch()`)

3. **Offline Support**: No persistence mechanism for offline usage.

## Possible Future Improvements

-   [ ] Cache persistence with AsyncStorage for offline support
-   [ ] Cache timestamps for automatic invalidation
-   [ ] Complete pagination management in context
-   [ ] Optimistic updates for swipes (update UI before API response)
-   [ ] Chat message caching
-   [ ] Background sync when app comes to foreground
-   [ ] Cache size limits and LRU eviction
