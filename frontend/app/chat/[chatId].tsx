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
    sendMessage,
    getCurrentFirebaseUid,
    markMessagesAsRead,
} from '@/lib/firebase';

export default function ChatDetail() {
    const { chatId } = useLocalSearchParams() as { chatId: string };
    const [messages, setMessages] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [text, setText] = useState('');
    const flatRef = useRef<FlatList>(null);

    useEffect(() => {
        let unsub: any;

        (async () => {
            try {
                await ensureFirebaseAuth();
                unsub = subscribeToMessages(chatId, (msgs) => {
                    setMessages(msgs as any[]);
                    setLoading(false);
                    // auto-scroll to bottom
                    setTimeout(
                        () => flatRef.current?.scrollToEnd({ animated: true }),
                        100
                    );

                    // Mark messages as read for this chat (resets unread counter)
                    if (msgs && msgs.length > 0) {
                        markMessagesAsRead(chatId).catch(() => {});
                    }
                });
            } catch (err) {
                console.error('Chat init error', err);
                setLoading(false);
            }
        })();

        return () => {
            if (unsub) unsub();
        };
    }, [chatId]);

    const handleSend = useCallback(async () => {
        const trimmed = text.trim();
        if (trimmed.length === 0) return;
        try {
            await sendMessage(chatId, trimmed);
            setText('');
        } catch (err) {
            console.error('Send message failed', err);
        }
    }, [chatId, text]);

    const renderItem = ({ item }: { item: any }) => {
        const currentUid = getCurrentFirebaseUid();
        const mine = item.senderId === currentUid;

        return (
            <View
                style={{
                    flexDirection: 'row',
                    justifyContent: mine ? 'flex-end' : 'flex-start',
                    paddingHorizontal: 16,
                    marginVertical: 6,
                }}
            >
                <View
                    style={{
                        maxWidth: '80%',
                        backgroundColor: mine ? Colors.primary : Colors.accent,
                        padding: 10,
                        borderRadius: 12,
                    }}
                >
                    <Text
                        style={{
                            color: mine ? Colors.white : Colors.darkGray,
                            fontFamily: Fonts.sans,
                        }}
                    >
                        {item.content}
                    </Text>
                    <Text
                        style={{
                            fontSize: 10,
                            color: 'rgba(255,255,255,0.6)',
                            marginTop: 6,
                        }}
                    >
                        {item.createdAt?.toDate
                            ? item.createdAt.toDate().toLocaleString()
                            : ''}
                    </Text>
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
                data={messages}
                renderItem={renderItem}
                keyExtractor={(it) => it.id}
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
                        style={{
                            flex: 1,
                            backgroundColor: 'rgba(255,255,255,0.06)',
                            paddingHorizontal: 12,
                            paddingVertical: 10,
                            borderRadius: 20,
                            color: Colors.white,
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
