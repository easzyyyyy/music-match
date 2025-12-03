import React, { useEffect, useRef, useState, useCallback } from 'react';
import { View, Text, Image, Dimensions } from 'react-native';

// TODO: Replace rn-swiper-list with a maintained alternative or custom implementation
// rn-swiper-list is using deprecated pointerEvents prop. Consider migrating to react-native-gesture-handler
// based swipe implementation or another actively maintained swipe library
import { Swiper } from 'rn-swiper-list';

import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Loading } from '@/components/Loading';
import {
    Match,
    fetchMatches,
    recordSwipe,
    prefetchMatches,
    MatchesResponse,
} from '@/lib/matchesService';

interface SwipeContainerProps {
    authToken: string;
    onNoMoreCards?: () => void;
}

const { width, height } = Dimensions.get('window');
const CARD_WIDTH = width * 0.9;
const CARD_HEIGHT = height * 0.7;

export const SwipeContainer: React.FC<SwipeContainerProps> = ({
    authToken,
    onNoMoreCards,
}) => {
    const [allCards, setAllCards] = useState<Match[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalProfiles, setTotalProfiles] = useState(0);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const pageSize = 10;
    const swiperRef = useRef(null);

    // Initialize: prefetch scores and load first batch
    useEffect(() => {
        const initialize = async () => {
            try {
                setLoading(true);
                // Prefetch all scores in background for optimal performance
                await prefetchMatches(authToken);
                // Load first batch
                await loadBatch(0);
            } catch (err) {
                console.error('Error initializing matches:', err);
                setError('Failed to load matches');
            } finally {
                setLoading(false);
            }
        };

        initialize();
    }, [authToken]);

    // Load a batch of matches from a specific page
    const loadBatch = async (page: number) => {
        try {
            const response: MatchesResponse = await fetchMatches(
                authToken,
                page,
                pageSize
            );
            setTotalProfiles(response.pagination.totalProfiles);

            if (page === 0) {
                // First load: replace all cards
                setAllCards(response.matches);
                setCurrentPage(0);
            } else {
                // Append new cards
                setAllCards((prev) => [...prev, ...response.matches]);
            }

            setCurrentPage(page);
            setError(null);
        } catch (err) {
            console.error('Error loading matches:', err);
            if (page === 0) {
                setError('Failed to load matches');
            }
        }
    };

    // Load more cards when user approaches the end of the stack
    const loadMoreCardsIfNeeded = useCallback(
        async (currentIndex: number) => {
            // Load more when user has 3 cards left
            const threshold = 3;
            const cardsRemaining = allCards.length - currentIndex;

            if (
                cardsRemaining <= threshold &&
                !isLoadingMore &&
                currentPage * pageSize + allCards.length < totalProfiles
            ) {
                setIsLoadingMore(true);
                try {
                    const nextPage = currentPage + 1;
                    const response: MatchesResponse = await fetchMatches(
                        authToken,
                        nextPage,
                        pageSize
                    );
                    setAllCards((prev) => [...prev, ...response.matches]);
                    setCurrentPage(nextPage);
                } catch (err) {
                    console.error('Error loading more cards:', err);
                } finally {
                    setIsLoadingMore(false);
                }
            }
        },
        [
            allCards.length,
            authToken,
            currentPage,
            isLoadingMore,
            pageSize,
            totalProfiles,
        ]
    );

    // Handle swipe right (match)
    const handleSwipeRight = async (cardIndex: number) => {
        const card = allCards[cardIndex];
        try {
            await recordSwipe(card.userId, 'right', authToken);
        } catch (err) {
            console.error('Error recording swipe:', err);
        }
    };

    // Handle swipe left (refuse)
    const handleSwipeLeft = async (cardIndex: number) => {
        const card = allCards[cardIndex];
        try {
            await recordSwipe(card.userId, 'left', authToken);
        } catch (err) {
            console.error('Error recording swipe:', err);
        }
    };

    // Handle index change to trigger prefetch
    const handleIndexChange = (index: number) => {
        loadMoreCardsIfNeeded(index);
    };

    // Render a single card
    const renderCard = useCallback((card: Match) => {
        return (
            <View
                className="flex-1 rounded-3xl overflow-hidden"
                style={{ width: CARD_WIDTH, height: CARD_HEIGHT }}
            >
                {/* Card Image */}
                <View className="flex-1 bg-gray-200">
                    {card.avatar ? (
                        <Image
                            source={{ uri: card.avatar }}
                            className="w-full h-full"
                            resizeMode="cover"
                        />
                    ) : (
                        <View className="flex-1 bg-gray-300 justify-center items-center">
                            <Text className="text-gray-500 text-lg">
                                No photo
                            </Text>
                        </View>
                    )}
                </View>

                {/* Card Info Overlay */}
                <View className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                    <View className="flex-row items-center justify-between">
                        <View className="flex-1">
                            <Text className="text-3xl font-bold text-white">
                                {card.username}
                            </Text>
                            <Text className="text-xl text-blue-300 font-semibold mt-1">
                                {(card.score * 100).toFixed(0)}% Match
                            </Text>
                        </View>
                    </View>
                </View>
            </View>
        );
    }, []);

    // Overlay label for right swipe
    const OverlayLabelRight = useCallback(() => {
        return (
            <View className="flex-1 justify-center items-center">
                <Text className="text-4xl font-bold text-green-500">♥</Text>
            </View>
        );
    }, []);

    // Overlay label for left swipe
    const OverlayLabelLeft = useCallback(() => {
        return (
            <View className="flex-1 justify-center items-center">
                <Text className="text-4xl font-bold text-red-500">✕</Text>
            </View>
        );
    }, []);

    if (loading) {
        return <Loading />;
    }

    if (error) {
        return (
            <View className="flex-1 justify-center items-center">
                <Text className="text-red-500 text-lg">{error}</Text>
            </View>
        );
    }

    if (allCards.length === 0) {
        return (
            <View className="flex-1 justify-center items-center">
                <Text className="text-gray-500 text-lg">No more profiles</Text>
            </View>
        );
    }

    return (
        <GestureHandlerRootView className="flex-1">
            <View className="flex-1 justify-center items-center">
                <Swiper
                    ref={swiperRef}
                    data={allCards}
                    renderCard={renderCard}
                    onSwipeRight={handleSwipeRight}
                    onSwipeLeft={handleSwipeLeft}
                    onIndexChange={handleIndexChange}
                    onSwipedAll={onNoMoreCards}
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

                {/* Loading indicator for more cards */}
                {isLoadingMore && (
                    <View className="absolute bottom-8 left-0 right-0 flex-row justify-center">
                        <Loading
                            size="small"
                            message="Chargement des profils..."
                        />
                    </View>
                )}
            </View>
        </GestureHandlerRootView>
    );
};
