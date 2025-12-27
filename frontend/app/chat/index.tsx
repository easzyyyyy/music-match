import '@/global.css';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'expo-router';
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
import { Colors, Fonts } from '@/constants/theme';
import { requestBackend } from '@/lib/api/adapter';
import { useUser } from '@/context/UserContext';
import { subscribeToChatMetadata, ensureFirebaseAuth } from '@/lib/firebase';

interface Chat {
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
}

export default function ChatPage() {
    const router = useRouter();
    const { user } = useUser();
    const [chats, setChats] = useState<Chat[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchChats();
    }, []);

    useEffect(() => {
        if (chats.length === 0 || !user?._id) return;

        const unsubscribers: (() => void)[] = [];

        (async () => {
            try {
                await ensureFirebaseAuth();

                // Subscribe to each chat's metadata
                chats.forEach((chat) => {
                    const unsub = subscribeToChatMetadata(
                        chat.firebaseChatId,
                        (data) => {
                            setChats((prevChats) =>
                                prevChats.map((c) => {
                                    if (
                                        c.firebaseChatId === chat.firebaseChatId
                                    ) {
                                        return {
                                            ...c,
                                            lastMessage:
                                                data?.lastMessage ||
                                                c.lastMessage,
                                            lastMessageAt:
                                                data?.lastMessageAt
                                                    ?.toDate?.()
                                                    ?.toISOString() ||
                                                c.lastMessageAt,
                                            unreadCount:
                                                data?.unreadCount?.[user._id] ||
                                                0,
                                        };
                                    }
                                    return c;
                                })
                            );
                        }
                    );
                    unsubscribers.push(unsub);
                });
            } catch (err) {
                console.error('Failed to subscribe to chat updates:', err);
            }
        })();

        return () => {
            unsubscribers.forEach((unsub) => unsub());
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [chats.length, user?._id]);

    const filteredChats = useMemo(() => {
        if (searchQuery.trim() === '') {
            return chats;
        } else {
            const query = searchQuery.toLowerCase();
            return chats.filter((chat) =>
                chat.participants.some((participant) =>
                    participant.username.toLowerCase().includes(query)
                )
            );
        }
    }, [searchQuery, chats]);

    const fetchChats = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await requestBackend('/api/chats');

            if (!data || !data.success) {
                throw new Error('Failed to fetch chats');
            }

            setChats(data.chats || []);
        } catch (err) {
            const errorMessage =
                err instanceof Error ? err.message : 'Failed to load chats';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const renderChatCard = ({ item }: { item: Chat }) => {
        const currentUserId = user?._id;
        const otherParticipant =
            item.participants.find((p) => p._id !== currentUserId) ||
            item.participants[0];

        return (
            <TouchableOpacity
                onPress={() => router.push(`/chat/${item.firebaseChatId}`)}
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
                <ProfileImage uri={otherParticipant.avatar} size={48} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text
                        style={{
                            fontSize: 16,
                            fontWeight: '600',
                            color: Colors.darkGray,
                            fontFamily: Fonts.sans,
                        }}
                    >
                        {otherParticipant.username}
                    </Text>
                    <Text
                        style={{
                            fontSize: 12,
                            color: Colors.lightGray,
                            fontFamily: Fonts.sans,
                            marginTop: 4,
                        }}
                    >
                        {item.lastMessage
                            ? `${item.lastMessage.substring(0, 30)}${
                                  item.lastMessage.length > 30 ? '...' : ''
                              }`
                            : 'No messages yet'}
                    </Text>
                    {item.unreadCount > 0 && (
                        <View
                            style={{
                                position: 'absolute',
                                right: 0,
                                top: 0,
                                backgroundColor: Colors.primary,
                                borderRadius: 10,
                                minWidth: 20,
                                height: 20,
                                justifyContent: 'center',
                                alignItems: 'center',
                            }}
                        >
                            <Text
                                style={{
                                    color: Colors.white,
                                    fontSize: 12,
                                    fontWeight: 'bold',
                                }}
                            >
                                {item.unreadCount}
                            </Text>
                        </View>
                    )}
                </View>
                <Image
                    source={require('@/assets/images/icons/chat.png')}
                    style={{ width: 24, height: 24 }}
                />
            </TouchableOpacity>
        );
    };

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

    if (loading && chats.length === 0) {
        return <Loading />;
    }

    if (error) {
        return <ErrorScreen error={error} onRetry={() => fetchChats()} />;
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

            {filteredChats.length === 0 && !loading ? (
                renderEmptyState()
            ) : (
                <FlatList
                    data={filteredChats}
                    renderItem={renderChatCard}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={{
                        paddingBottom: 24,
                    }}
                />
            )}
        </View>
    );
}
