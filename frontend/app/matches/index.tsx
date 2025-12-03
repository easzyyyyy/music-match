import '@/global.css';

import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity } from 'react-native';
import { Loading } from '@/components/Loading';
import { ErrorScreen } from '@/components/ErrorScreen';
import { useLogout } from '@/hooks/useLogout';
import { requestBackend } from '@/lib/api/adapter';

interface MatchedUser {
    userId: string;
    username: string;
    avatar: string;
    matchedAt: string;
}

interface PaginationInfo {
    currentPage: number;
    pageSize: number;
    totalMatches: number;
    totalPages: number;
    hasMore: boolean;
    nextPage: number | null;
}

export default function MatchesPage() {
    const [matches, setMatches] = useState<MatchedUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(0);
    const [pagination, setPagination] = useState<PaginationInfo | null>(null);
    const handleLogout = useLogout(false);

    useEffect(() => {
        fetchMatches(0);
    }, []);

    const fetchMatches = async (page: number) => {
        try {
            setLoading(true);
            setError(null);
            const data = await requestBackend(
                `/matches/confirmed?page=${page}&pageSize=10`
            );

            if (!data) {
                throw new Error('Failed to fetch matches');
            }

            setMatches(data.matches || []);
            setPagination(data.pagination);
            setCurrentPage(page);
        } catch (err) {
            const errorMessage =
                err instanceof Error ? err.message : 'Failed to load matches';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleLoadMore = () => {
        if (pagination?.hasMore) {
            fetchMatches(currentPage + 1);
        }
    };

    const renderMatchCard = ({ item }: { item: MatchedUser }) => (
        <TouchableOpacity
            activeOpacity={0.7}
            className="mx-4 my-2 p-4 bg-white rounded-lg shadow-md flex-row items-center border border-gray-200"
        >
            {item.avatar && (
                <Image
                    source={{ uri: item.avatar }}
                    className="w-16 h-16 rounded-full mr-4"
                />
            )}
            <View className="flex-1">
                <Text className="text-lg font-semibold text-gray-800">
                    {item.username}
                </Text>
                <Text className="text-sm text-gray-500">
                    {new Date(item.matchedAt).toLocaleDateString('fr-FR')}
                </Text>
            </View>
            <Text className="text-xl">💬</Text>
        </TouchableOpacity>
    );

    const renderEmptyState = () => (
        <View className="flex-1 justify-center items-center px-4">
            <Text className="text-2xl mb-4">❤️</Text>
            <Text className="text-xl font-semibold text-gray-800 text-center">
                Aucun match pour le moment
            </Text>
            <Text className="text-gray-500 text-center mt-2">
                Swipez pour trouver vos matches !
            </Text>
        </View>
    );

    if (loading && matches.length === 0) {
        return <Loading />;
    }

    if (error) {
        return (
            <ErrorScreen
                error={error}
                onRetry={() => fetchMatches(0)}
                onLogout={handleLogout}
            />
        );
    }

    return (
        <View className="flex-1 bg-gray-50">
            <View className="p-4 bg-blue-600">
                <Text className="text-2xl font-bold text-white">
                    Mes Matches
                </Text>
                {pagination && (
                    <Text className="text-blue-100 text-sm mt-1">
                        {pagination.totalMatches} match
                        {pagination.totalMatches !== 1 ? 'es' : ''}
                    </Text>
                )}
            </View>

            {matches.length === 0 ? (
                renderEmptyState()
            ) : (
                <FlatList
                    data={matches}
                    renderItem={renderMatchCard}
                    keyExtractor={(item) => item.userId}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={
                        pagination?.hasMore ? (
                            <View className="py-4">
                                <Loading size="small" message="Chargement..." />
                            </View>
                        ) : null
                    }
                />
            )}
        </View>
    );
}
