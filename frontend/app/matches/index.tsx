import '@/global.css';

import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    FlatList,
    Image,
    TouchableOpacity,
    TextInput,
} from 'react-native';
import { Loading } from '@/components/Loading';
import { ErrorScreen } from '@/components/ErrorScreen';
import { ProfileImage } from '@/components/ProfileImage';
import { useLogout } from '@/hooks/useLogout';
import { Colors, Fonts } from '@/constants/theme';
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
    const [filteredMatches, setFilteredMatches] = useState<MatchedUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(0);
    const [pagination, setPagination] = useState<PaginationInfo | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const handleLogout = useLogout(false);

    useEffect(() => {
        fetchMatchesChats(0);
    }, []);

    useEffect(() => {
        if (searchQuery.trim() === '') {
            setFilteredMatches(matches);
        } else {
            const query = searchQuery.toLowerCase();
            setFilteredMatches(
                matches.filter((match) =>
                    match.username.toLowerCase().includes(query)
                )
            );
        }
    }, [searchQuery, matches]);

    const fetchMatchesChats = async (page: number) => {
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
            fetchMatchesChats(currentPage + 1);
        }
    };

    const renderMatchCard = ({ item }: { item: MatchedUser }) => (
        <TouchableOpacity
            activeOpacity={0.7}
            style={{
                marginHorizontal: 16,
                marginVertical: 2,
                paddingHorizontal: 12,
                paddingVertical: 12,
                backgroundColor: Colors.accent,
                borderRadius: 12,
                flexDirection: 'row',
                alignItems: 'center',
            }}
        >
            <ProfileImage uri={item.avatar} size={48} />
            <View style={{ flex: 1, marginLeft: 12 }}>
                <Text
                    style={{
                        fontSize: 16,
                        fontWeight: '600',
                        color: Colors.darkGray,
                        fontFamily: Fonts.sans,
                    }}
                >
                    {item.username}
                </Text>
                <Text
                    style={{
                        fontSize: 12,
                        color: Colors.lightGray,
                        fontFamily: Fonts.sans,
                        marginTop: 4,
                    }}
                >
                    {new Date(item.matchedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                    })}
                    {/* TODO: Display last message date and last message preview */}
                </Text>
            </View>
            <Image
                source={require('@/assets/images/icons/chat.png')}
                style={{ width: 24, height: 24 }}
            />
        </TouchableOpacity>
    );

    const renderEmptyState = () => (
        <View
            style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                paddingHorizontal: 24,
            }}
        >
            <Text style={{ fontSize: 48, marginBottom: 16 }}>❤️</Text>
            <Text
                style={{
                    fontSize: 20,
                    fontWeight: '600',
                    color: Colors.white,
                    textAlign: 'center',
                    fontFamily: Fonts.sans,
                }}
            >
                No matches yet
            </Text>
            <Text
                style={{
                    color: Colors.white,
                    textAlign: 'center',
                    marginTop: 8,
                    opacity: 0.7,
                    fontFamily: Fonts.sans,
                }}
            >
                Swipe through profiles to find your perfect match!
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
                onRetry={() => fetchMatchesChats(0)}
                onLogout={handleLogout}
            />
        );
    }

    return (
        <View style={{ flex: 1 }}>
            <View
                style={{
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                }}
            >
                <TextInput
                    placeholder="Search matches..."
                    placeholderTextColor={Colors.lightGray}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.35)',
                        paddingHorizontal: 12,
                        paddingVertical: 10,
                        borderRadius: 20,
                        color: Colors.white,
                        fontFamily: Fonts.sans,
                        fontSize: 14,
                    }}
                />
            </View>

            {filteredMatches.length === 0 && !loading ? (
                renderEmptyState()
            ) : (
                <FlatList
                    data={filteredMatches}
                    renderItem={renderMatchCard}
                    keyExtractor={(item) => item.userId}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={
                        pagination?.hasMore ? (
                            <View style={{ paddingVertical: 16 }}>
                                <Loading
                                    size="small"
                                    message="Loading more..."
                                />
                            </View>
                        ) : null
                    }
                    contentContainerStyle={{
                        paddingBottom: 24,
                    }}
                />
            )}
        </View>
    );
}
