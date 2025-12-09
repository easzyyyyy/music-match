import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, Image, Dimensions } from 'react-native';
import { Swiper } from 'rn-swiper-list';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Loading } from '@/components/Loading';
import { Match, fetchMatches, recordSwipe } from '@/lib/matchesService';

interface SwipeContainerProps {
    authToken: string;
    onNoMoreCards?: () => void;
    onError?: (error: string) => void;
}

const { width, height } = Dimensions.get('window');
const CARD_WIDTH = width * 0.9;
const CARD_HEIGHT = height * 0.7;
const PAGE_SIZE = 10;
const PREFETCH_THRESHOLD = 3; // Start prefetch when 3 cards remaining

export const SwipeContainer: React.FC<SwipeContainerProps> = ({
    authToken,
    onNoMoreCards,
    onError,
}) => {
    // State management
    const [cards, setCards] = useState<Match[]>([]);
    const [loading, setLoading] = useState(true);
    const [hasMore, setHasMore] = useState(false);

    // Refs to avoid stale closures in Swiper callbacks
    // The rn-swiper-list library captures callbacks once and doesn't update them on re-renders
    // Using refs ensures we always read the latest values
    const prefetchInProgressRef = useRef(false); // Prevents concurrent fetch requests
    const cardsRef = useRef<Match[]>(cards); // Always has current cards array
    const hasMoreRef = useRef(hasMore); // Always has current hasMore flag
    const authTokenRef = useRef(authToken); // Always has current auth token

    // Sync refs with state changes
    // TODO: COMPLEXITY - Multiple useEffect for ref syncing
    //       Currently using 3 separate useEffect hooks to sync refs with state
    //       This is necessary to avoid stale closures with rn-swiper-list callbacks
    //       The library captures callbacks once and doesn't re-render them
    //       Alternative approaches to consider:
    //       1. Use useReducer to manage all state in one place
    //       2. Find alternative swiper library with better callback handling
    //       3. Keep as-is - well documented and working correctly
    //       Priority: Low - current solution is stable
    useEffect(() => {
        cardsRef.current = cards;
    }, [cards]);

    useEffect(() => {
        hasMoreRef.current = hasMore;
    }, [hasMore]);

    useEffect(() => {
        authTokenRef.current = authToken;
    }, [authToken]);

    /**
     * Fetches matches from the backend API
     * @param isInitial - If true, replaces all cards. If false, appends to existing cards.
     */
    const loadMatches = useCallback(async (isInitial: boolean) => {
        try {
            if (isInitial) {
                setLoading(true);
            }

            const res = await fetchMatches(PAGE_SIZE);
            const newCards = res.matches;

            if (isInitial) {
                setCards(newCards);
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
                err instanceof Error ? err.message : 'Failed to load matches';
            if (onError) {
                onError(errorMessage);
            }
            setLoading(false);
            prefetchInProgressRef.current = false;
        }
    }, [onError]);

    // Load initial matches on mount
    useEffect(() => {
        loadMatches(true);
    }, [loadMatches]);
    /**
     * Handles right swipe (like) - records the match decision to backend
     */
    const handleSwipeRight = async (cardIndex: number) => {
        const currentCards = cardsRef.current;
        const card = currentCards[cardIndex];
        console.log('Swiping right on card:', card); // Debug log
        if (!card || !card.userId) {
            console.error('Invalid card or userId for right swipe:', card);
            return;
        }

        try {
            await recordSwipe(card.userId, 'right');
        } catch (err) {
            console.error('Error recording swipe right:', err);
        }

        // Remove the swiped card
        setCards(prev => prev.filter((_, i) => i !== cardIndex));
    };

    /**
     * Handles left swipe (pass) - records the match decision to backend
     */
    const handleSwipeLeft = async (cardIndex: number) => {
        const currentCards = cardsRef.current;
        const card = currentCards[cardIndex];
        console.log('Swiping left on card:', card); // Debug log
        if (!card || !card.userId) {
            console.error('Invalid card or userId for left swipe:', card);
            return;
        }

        try {
            await recordSwipe(card.userId, 'left');
        } catch (err) {
            console.error('Error recording swipe left:', err);
        }

        // Remove the swiped card
        setCards(prev => prev.filter((_, i) => i !== cardIndex));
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
    const renderCard = (card: Match) => (
        <View
            className="flex-1 rounded-3xl overflow-hidden"
            style={{ width: CARD_WIDTH, height: CARD_HEIGHT }}
        >
            <View className="flex-1 bg-gray-200">
                {card.avatar ? (
                    <Image
                        source={{ uri: card.avatar }}
                        className="w-full h-full"
                        resizeMode="cover"
                    />
                ) : (
                    <View className="flex-1 bg-gray-300 justify-center items-center">
                        <Text className="text-gray-500 text-lg">No photo</Text>
                    </View>
                )}
            </View>

            <View className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                <View className="flex-row items-center justify-between">
                    <View className="flex-1">
                        <Text className="text-3xl font-bold text-white">
                            {card.username}
                        </Text>
                        <Text className="text-xl text-blue-300 font-semibold mt-1">
                            {(card.score * 100).toFixed(1)}% Match
                        </Text>
                    </View>
                </View>
            </View>
        </View>
    );

    // Overlay shown when swiping right (like)
    const OverlayLabelRight = () => (
        <View className="flex-1 justify-center items-center">
            <Text className="text-4xl font-bold text-green-500">♥</Text>
        </View>
    );

    // Overlay shown when swiping left (pass)
    const OverlayLabelLeft = () => (
        <View className="flex-1 justify-center items-center">
            <Text className="text-4xl font-bold text-red-500">✕</Text>
        </View>
    );

    return (
        <GestureHandlerRootView className="flex-1">
            <View className="flex-1 justify-center items-center">
                <Swiper
                    data={cards}
                    renderCard={renderCard}
                    onSwipeRight={handleSwipeRight}
                    onSwipeLeft={handleSwipeLeft}
                    onIndexChange={handleIndexChange}
                    onSwipedAll={handleSwipedAll}
                    cardStyle={{
                        width: CARD_WIDTH,
                        height: CARD_HEIGHT,
                        borderRadius: 24,
                    }}
                    OverlayLabelRight={OverlayLabelRight}
                    OverlayLabelLeft={OverlayLabelLeft}
                    outputOverlayLabelRightOpacityRange={[0, 1]}
                    outputOverlayLabelLeftOpacityRange={[0, 1]}
                />
            </View>
        </GestureHandlerRootView>
    );
};
