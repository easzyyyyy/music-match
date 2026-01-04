import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Swiper, SwiperCardRefType } from 'rn-swiper-list';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Loading } from '@/components/Loading';
import { Match, fetchMatches, recordSwipe } from '@/lib/matchesService';
import { MatchCard } from '@/components/MatchCard';
import { Colors } from '@/constants/theme';
import { useUser } from '@/context/UserContext';

interface SwipeContainerProps {
    onNoMoreCards?: () => void;
    onError?: (error: string) => void;
}

const PAGE_SIZE = 10;
const PREFETCH_THRESHOLD = 3; // Start prefetch when 3 cards remaining

export const SwipeContainer: React.FC<SwipeContainerProps> = ({
    onNoMoreCards,
    onError,
}) => {
    const { matches, refreshMatches, removeMatch } = useUser();

    // State management
    const [cards, setCards] = useState<Match[]>([]);
    const [loading, setLoading] = useState(true);
    const [hasMore, setHasMore] = useState(false);

    const swiperRef = useRef<SwiperCardRefType>(null);

    // Refs to avoid stale closures in Swiper callbacks
    // The rn-swiper-list library captures callbacks once and doesn't update them on re-renders
    // Using refs ensures we always read the latest values
    const prefetchInProgressRef = useRef(false); // Prevents concurrent fetch requests
    const cardsRef = useRef<Match[]>(cards); // Always has current cards array
    const hasMoreRef = useRef(hasMore); // Always has current hasMore flag

    // Sync refs with state changes
    useEffect(() => {
        cardsRef.current = cards;
    }, [cards]);

    useEffect(() => {
        hasMoreRef.current = hasMore;
    }, [hasMore]);

    // Initialize cards from context cache
    useEffect(() => {
        if (matches.length > 0 && cards.length === 0) {
            setCards(matches);
            setHasMore(matches.length >= PAGE_SIZE);
            setLoading(false);
        }
    }, [matches, cards.length]);

    /**
     * Fetches matches from the backend API
     * @param isInitial - If true, replaces all cards. If false, appends to existing cards.
     */
    const loadMatches = useCallback(
        async (isInitial: boolean) => {
            try {
                if (isInitial) {
                    setLoading(true);
                }

                const res = await fetchMatches(PAGE_SIZE);
                const newCards = res.matches;

                if (isInitial) {
                    setCards(newCards);
                    // Also update the context cache
                    await refreshMatches(PAGE_SIZE);
                } else {
                    // Append new cards, filtering out duplicates
                    setCards((prev) => {
                        const existingIds = new Set(prev.map((c) => c.userId));
                        const uniqueNewCards = newCards.filter(
                            (card) => !existingIds.has(card.userId)
                        );
                        return [...prev, ...uniqueNewCards];
                    });
                }

                setHasMore(res.pagination.hasMore);
                setLoading(false);
                prefetchInProgressRef.current = false;
            } catch (err) {
                const errorMessage =
                    err instanceof Error
                        ? err.message
                        : 'Failed to load matches';
                if (onError) {
                    onError(errorMessage);
                }
                setLoading(false);
                prefetchInProgressRef.current = false;
            }
        },
        [onError, refreshMatches]
    );

    // Load initial matches on mount (only if cache is empty)
    useEffect(() => {
        if (matches.length === 0) {
            loadMatches(true);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    /**
     * Handles right swipe (like) - records the match decision to backend
     */
    const handleSwipeRight = async (cardIndex: number) => {
        const currentCards = cardsRef.current;
        const card = currentCards[cardIndex];
        if (!card) return;

        try {
            await recordSwipe(card.userId, 'right');
            // Remove from both local state and global cache to prevent reappearance
            setCards((prev) => prev.filter((c) => c.userId !== card.userId));
            removeMatch(card.userId);
        } catch (err) {
            console.error('Error recording swipe right:', err);
        }
    };

    /**
     * Handles left swipe (pass) - records the match decision to backend
     */
    const handleSwipeLeft = async (cardIndex: number) => {
        const currentCards = cardsRef.current;
        const card = currentCards[cardIndex];
        if (!card) return;

        try {
            await recordSwipe(card.userId, 'left');
            // Remove from both local state and global cache to prevent reappearance
            setCards((prev) => prev.filter((c) => c.userId !== card.userId));
            removeMatch(card.userId);
        } catch (err) {
            console.error('Error recording swipe left:', err);
        }
    };

    /**
     * Called by Swiper when the visible card index changes
     * Triggers prefetch when user is within PREFETCH_THRESHOLD cards of the end
     */
    const handleIndexChange = (index: number) => {
        const currentCards = cardsRef.current;
        const currentHasMore = hasMoreRef.current;

        // Prefetch more cards when approaching the end
        if (
            index >= currentCards.length - PREFETCH_THRESHOLD &&
            currentHasMore &&
            !prefetchInProgressRef.current
        ) {
            prefetchInProgressRef.current = true; // Set flag synchronously to prevent race condition
            loadMatches(false);
        }
    };

    /**
     * Called by Swiper when all cards have been swiped
     * Either loads more cards or notifies parent component
     */
    const handleSwipedAll = () => {
        const currentHasMore = hasMoreRef.current;

        if (currentHasMore && !prefetchInProgressRef.current) {
            prefetchInProgressRef.current = true; // Set flag synchronously to prevent race condition
            loadMatches(false);
        } else if (onNoMoreCards) {
            setCards([]); // Clear
            onNoMoreCards();
        }
    };

    // Loading state
    if (loading) return <Loading />;

    // Empty state
    if (cards.length === 0) {
        return (
            <View className="flex-1 justify-center items-center">
                <Text className="text-gray-500 text-lg">No more profiles</Text>
            </View>
        );
    }

    /**
     * Renders a single match card with user info and compatibility score
     */
    const renderCard = (card: Match) => <MatchCard card={card} />;

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <View style={{ flex: 1 }}>
                <View
                    style={{
                        flex: 1,
                        justifyContent: 'center',
                        alignItems: 'center',
                    }}
                >
                    <Swiper
                        ref={swiperRef}
                        data={cards}
                        renderCard={renderCard}
                        onSwipeRight={handleSwipeRight}
                        onSwipeLeft={handleSwipeLeft}
                        onIndexChange={handleIndexChange}
                        onSwipedAll={handleSwipedAll}
                        cardStyle={{
                            justifyContent: 'center',
                            alignItems: 'center',
                            width: '95%',
                            height: '98%',
                            borderRadius: 24,
                        }}
                    />
                </View>
                <View
                    style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingHorizontal: 20,
                        marginTop: 10,
                    }}
                >
                    <TouchableOpacity
                        onPress={() => swiperRef.current?.swipeLeft()}
                        style={{
                            backgroundColor: Colors.primary,
                            borderRadius: 30,
                            width: 60,
                            height: 60,
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}
                    >
                        <Text style={{ fontSize: 30, color: 'white' }}>✕</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => swiperRef.current?.swipeRight()}
                        style={{
                            backgroundColor: Colors.secondary,
                            borderRadius: 30,
                            width: 60,
                            height: 60,
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}
                    >
                        <Text style={{ fontSize: 30, color: 'white' }}>♥</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </GestureHandlerRootView>
    );
};
