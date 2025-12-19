import '@/global.css';
import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
    View,
    Text,
    FlatList,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ProfileImage } from '@/components/ProfileImage';
import { Colors, Fonts } from '@/constants/theme';
import { Loading } from '@/components/Loading';
import {
    ensureFirebaseAuth,
    subscribeToMessages,
    subscribeToChatMetadata,
    sendMessage,
    getCurrentFirebaseUid,
    markMessagesAsRead,
} from '@/lib/firebase';
import { requestBackend } from '@/lib/api/adapter';

export default function ChatDetail() {
    const { chatId } = useLocalSearchParams() as { chatId: string };
    const [messages, setMessages] = useState<any[]>([]);
    const [participants, setParticipants] = useState<Record<string, any>>({});
    const [loading, setLoading] = useState(true);
    const [text, setText] = useState('');
    const [lastSeenMessageId, setLastSeenMessageId] = useState<string | null>(
        null
    );
    const flatRef = useRef<FlatList>(null);

    useEffect(() => {
        let unsubMessages: any;
        let unsubChat: any;

        (async () => {
            try {
                await ensureFirebaseAuth();
                const currentUid = getCurrentFirebaseUid();

                try {
                    const res: any = await requestBackend(
                        `/api/chats/${chatId}`
                    );
                    if (res?.success && res.chat?.participants) {
                        const map: Record<string, any> = {};
                        res.chat.participants.forEach((p: any) => {
                            map[p._id] = p;
                        });
                        setParticipants(map);
                    }
                } catch {}

                // Subscribe to chat metadata to get lastSeenBy in real-time
                unsubChat = subscribeToChatMetadata(chatId, (data) => {
                    if (data?.lastSeenBy) {
                        // Find other participant's last seen message
                        const otherUserLastSeen = Object.entries(
                            data.lastSeenBy
                        ).find(([uid]) => uid !== currentUid);
                        if (otherUserLastSeen) {
                            setLastSeenMessageId(
                                otherUserLastSeen[1] as string
                            );
                        }
                    }
                });

                unsubMessages = subscribeToMessages(chatId, (msgs) => {
                    setMessages(msgs as any[]);
                    setLoading(false);
                    setTimeout(
                        () => flatRef.current?.scrollToEnd({ animated: true }),
                        100
                    );
                    if (msgs?.length > 0) {
                        markMessagesAsRead(chatId)
                            .then(() =>
                                console.log('✅ Messages marked as read')
                            )
                            .catch((err) =>
                                console.error(
                                    '❌ markMessagesAsRead error:',
                                    err
                                )
                            );
                    }
                });
            } catch (err) {
                console.error('Chat init error', err);
                setLoading(false);
            }
        })();

        return () => {
            unsubMessages?.();
            unsubChat?.();
        };
    }, [chatId]);

    const handleSend = useCallback(async () => {
        const trimmed = text.trim();
        if (!trimmed) return;
        try {
            await sendMessage(chatId, trimmed);
            setText('');
            setTimeout(
                () => flatRef.current?.scrollToEnd({ animated: true }),
                50
            );
        } catch (err) {
            console.error('Send message failed', err);
        }
    }, [chatId, text]);

    const buildDisplayItems = (msgs: any[]) => {
        const items: any[] = [];
        let lastDateStr: string | null = null;

        for (const m of msgs) {
            const date = m.createdAt?.toDate?.() || new Date();
            const dateStr = date.toDateString();

            if (lastDateStr !== dateStr) {
                items.push({ type: 'date', date });
                lastDateStr = dateStr;
            }

            const last = items[items.length - 1];
            if (last?.type === 'group') {
                const lastMsg = last.messages[last.messages.length - 1];
                const lastTime = lastMsg.createdAt?.toDate?.().getTime() || 0;
                const curTime = date.getTime();

                // Check if we need to split the group because of last seen message
                const shouldSplit =
                    lastSeenMessageId &&
                    last.messages.some(
                        (msg: any) => msg.id === lastSeenMessageId
                    ) &&
                    m.id !== lastSeenMessageId;

                if (
                    !shouldSplit &&
                    last.senderId === m.senderId &&
                    curTime - lastTime <= 2 * 60 * 1000
                ) {
                    last.messages.push(m);
                    continue;
                }
            }

            items.push({ type: 'group', senderId: m.senderId, messages: [m] });
        }

        return items;
    };

    const getCornerRadius = (
        isFirst: boolean,
        isLast: boolean,
        isSingle: boolean,
        centerIsRight: boolean
    ) => {
        const base = 12;
        const small = 2;

        if (isSingle) {
            return { tl: base, tr: base, bl: base, br: base };
        }

        if (isFirst) {
            return centerIsRight
                ? { tl: base, tr: base, bl: small, br: base }
                : { tl: base, tr: base, bl: base, br: small };
        }

        if (isLast) {
            return centerIsRight
                ? { tl: small, tr: base, bl: base, br: base }
                : { tl: base, tr: small, bl: base, br: base };
        }

        return centerIsRight
            ? { tl: small, tr: base, bl: small, br: base }
            : { tl: base, tr: small, bl: base, br: small };
    };

    const renderItem = ({ item }: { item: any }) => {
        if (item.type === 'date') {
            const label =
                item.date.toDateString() === new Date().toDateString()
                    ? "Aujourd'hui"
                    : item.date.toLocaleDateString();

            return (
                <View style={{ alignItems: 'center', marginVertical: 10 }}>
                    <View
                        style={{
                            backgroundColor: 'rgba(255,255,255,0.12)',
                            paddingHorizontal: 12,
                            paddingVertical: 6,
                            borderRadius: 12,
                        }}
                    >
                        <Text style={{ color: Colors.white, fontSize: 12 }}>
                            {label}
                        </Text>
                    </View>
                </View>
            );
        }

        const { messages: msgs, senderId } = item;
        const currentUid = getCurrentFirebaseUid();
        const mine = senderId === currentUid;

        // Get other participant (not current user)
        const otherParticipant = Object.values(participants).find(
            (p: any) => p._id !== currentUid
        );

        return (
            <View
                style={{
                    paddingHorizontal: 16,
                    marginVertical: 8,
                }}
            >
                <View
                    style={{
                        maxWidth: '70%',
                        alignSelf: mine ? 'flex-end' : 'flex-start',
                    }}
                >
                    {msgs.map((m: any, i: number) => {
                        const isFirst = i === 0;
                        const isLast = i === msgs.length - 1;
                        const isSingle = msgs.length === 1;
                        const centerIsRight = !mine;
                        const radius = getCornerRadius(
                            isFirst,
                            isLast,
                            isSingle,
                            centerIsRight
                        );
                        const isLastSeen = m.id === lastSeenMessageId;

                        return (
                            <View key={m.id}>
                                <View
                                    style={{
                                        marginBottom: isLast ? 0 : 2,
                                        alignSelf: mine
                                            ? 'flex-end'
                                            : 'flex-start',
                                    }}
                                >
                                    <View
                                        style={{
                                            backgroundColor: mine
                                                ? Colors.primary
                                                : 'rgba(0,0,0,0.4)',
                                            paddingHorizontal: 10,
                                            paddingVertical: 8,
                                            borderTopLeftRadius: radius.tl,
                                            borderTopRightRadius: radius.tr,
                                            borderBottomLeftRadius: radius.bl,
                                            borderBottomRightRadius: radius.br,
                                        }}
                                    >
                                        <Text
                                            style={{
                                                color: Colors.white,
                                                fontFamily: Fonts.sans,
                                            }}
                                        >
                                            {m.content}
                                        </Text>
                                    </View>
                                </View>

                                {/* Show avatar right after the last seen message */}
                                {isLastSeen && otherParticipant && (
                                    <View
                                        style={{
                                            marginTop: 4,
                                            marginBottom: isLast ? 0 : 2,
                                            alignSelf: mine
                                                ? 'flex-end'
                                                : 'flex-start',
                                        }}
                                    >
                                        <ProfileImage
                                            uri={otherParticipant.avatar}
                                            size={16}
                                        />
                                    </View>
                                )}
                            </View>
                        );
                    })}
                </View>
            </View>
        );
    };

    if (loading) return <Loading />;

    return (
        <KeyboardAvoidingView
            style={{ flex: 1, backgroundColor: Colors.accent || '#000' }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={90}
        >
            <FlatList
                ref={flatRef}
                data={buildDisplayItems(messages)}
                renderItem={renderItem}
                keyExtractor={(it, idx) =>
                    it.type === 'date'
                        ? `date-${it.date.toDateString()}-${idx}`
                        : `group-${it.senderId}-${it.messages?.[0]?.id || idx}`
                }
                contentContainerStyle={{ paddingVertical: 12 }}
            />

            <View
                style={{
                    padding: 12,
                    borderTopWidth: 1,
                    borderTopColor: 'rgba(255,255,255,0.06)',
                }}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <TextInput
                        placeholder="Message..."
                        placeholderTextColor={Colors.lightGray}
                        value={text}
                        onChangeText={setText}
                        onSubmitEditing={handleSend}
                        returnKeyType="send"
                        style={{
                            flex: 1,
                            backgroundColor: 'rgba(255,255,255,0.95)',
                            paddingHorizontal: 12,
                            paddingVertical: 10,
                            borderRadius: 20,
                            color: '#000',
                            fontFamily: Fonts.sans,
                            marginRight: 8,
                        }}
                    />
                    <TouchableOpacity
                        onPress={handleSend}
                        style={{
                            backgroundColor: Colors.primary,
                            paddingHorizontal: 14,
                            paddingVertical: 10,
                            borderRadius: 20,
                        }}
                    >
                        <Text
                            style={{ color: Colors.white, fontWeight: '600' }}
                        >
                            Send
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}
