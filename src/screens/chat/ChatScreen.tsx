// src/screens/main/ChatScreen.tsx
import React, { useEffect, useState } from 'react';
import {
    FlatList,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    limit,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp,
    updateDoc,
    where,
} from 'firebase/firestore';
import { db } from '../../api/firebase';
import { useAuth } from '../../context/AuthContext';
import { Chat, Message, UserProfile } from '../../types';
import { colors, radius, spacing } from '../../theme';
import MessageBubble from '../../components/MessageBubble';
import { Ionicons } from '@expo/vector-icons';
import Avatar from '../../components/Avatar';
import { useRoute, useNavigation } from '@react-navigation/native';
import ConfirmModal from '../../components/ConfirmModal';

interface RouteParams {
    chatId?: string | null;
    contactUserId?: string;
}

const ChatScreen: React.FC = () => {
    const { profile } = useAuth();
    const route = useRoute<any>();
    const navigation: any = useNavigation();
    const { chatId: initialChatId, contactUserId } = route.params as RouteParams;

    const [chatId, setChatId] = useState<string | null>(initialChatId ?? null);
    const [chat, setChat] = useState<Chat | null>(null);
    const [otherUser, setOtherUser] = useState<UserProfile | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [expandedMessageId, setExpandedMessageId] = useState<string | null>(null);
    const [messageToDelete, setMessageToDelete] = useState<Message | null>(null);
    const [deletingMessage, setDeletingMessage] = useState(false);

    // Ensure: one direct chat per pair (me, X)
    useEffect(() => {
        const init = async () => {
            if (!profile) return;
            if (chatId) return;

            if (contactUserId) {
                // Try to find existing direct chat between me and contactUserId
                const directQ = query(
                    collection(db, 'chats'),
                    where('type', '==', 'direct'),
                    where('memberIds', 'array-contains', profile.id)
                );
                const snap = await getDocs(directQ);
                const existing = snap.docs.find((d) => {
                    const m = (d.data() as any).memberIds ?? [];
                    return m.includes(contactUserId);
                });

                if (existing) {
                    setChatId(existing.id);
                    return;
                }

                // No chat yet → create new
                const newChatRef = await addDoc(collection(db, 'chats'), {
                    type: 'direct',
                    memberIds: [profile.id, contactUserId],
                    createdAt: serverTimestamp(),
                    createdById: profile.id,
                    updatedAt: serverTimestamp(),
                });
                setChatId(newChatRef.id);
            }
        };
        init();
    }, [chatId, contactUserId, profile?.id]);

    // Listen to chat + messages
    useEffect(() => {
        if (!chatId || !profile) return;

        const chatRef = doc(db, 'chats', chatId);
        const unsubChat = onSnapshot(chatRef, async (snap) => {
            if (!snap.exists()) return;
            const c = snap.data() as any;
            const mapped: Chat = {
                id: snap.id,
                type: c.type,
                title: c.title,
                avatarUrl: c.avatarUrl,
                memberIds: c.memberIds ?? [],
                adminId: c.adminId,
                lastMessageText: c.lastMessageText,
                lastMessageSenderId: c.lastMessageSenderId,
                lastMessageAt: c.lastMessageAt?.toDate ? c.lastMessageAt.toDate() : null,
                createdById: c.createdById,
                createdAt: c.createdAt?.toDate ? c.createdAt.toDate() : null,
                updatedAt: c.updatedAt?.toDate ? c.updatedAt.toDate() : null,
            };
            setChat(mapped);

            if (mapped.type === 'direct') {
                const otherId = mapped.memberIds.find((id) => id !== profile.id);
                if (otherId) {
                    const uSnap = await getDoc(doc(db, 'users', otherId));
                    if (uSnap.exists()) {
                        const u = uSnap.data() as any;
                        setOtherUser({
                            id: uSnap.id,
                            phone: u.phone,
                            displayName: u.displayName ?? u.phone,
                            avatarUrl: u.avatarUrl,
                            statusMessage: u.statusMessage,
                            online: u.online,
                            lastSeen: u.lastSeen?.toDate ? u.lastSeen.toDate() : null,
                            favoriteChatIds: [],
                            favoriteContactIds: [],
                            createdAt: null,
                        });
                    }
                } else {
                    // self-chat → show my own profile as header
                    setOtherUser({
                        id: profile.id,
                        phone: profile.phone,
                        displayName: profile.displayName,
                        avatarUrl: profile.avatarUrl,
                        statusMessage: profile.statusMessage,
                        online: profile.online ?? false,
                        lastSeen: profile.lastSeen ?? null,
                        favoriteChatIds: profile.favoriteChatIds ?? [],
                        favoriteContactIds: profile.favoriteContactIds ?? [],
                        createdAt: profile.createdAt ?? null,
                    });
                }
            }
        });

        const msgsQ = query(
            collection(db, 'chats', chatId, 'messages'),
            orderBy('createdAt', 'asc')
        );
        const unsubMsgs = onSnapshot(msgsQ, (snap) => {
            const list: Message[] = snap.docs.map((d) => {
                const m = d.data() as any;
                return {
                    id: d.id,
                    chatId,
                    senderId: m.senderId,
                    type: m.type,
                    text: m.text,
                    mediaUrl: m.mediaUrl,
                    mediaType: m.mediaType,
                    fileName: m.fileName,
                    fileSize: m.fileSize,
                    createdAt: m.createdAt?.toDate ? m.createdAt.toDate() : null,
                };
            });
            setMessages(list);
        });

        return () => {
            unsubChat();
            unsubMsgs();
        };
    }, [chatId, profile?.id]);

    const handleSend = async () => {
        if (!profile || !chatId || !input.trim()) return;
        const text = input.trim();
        setInput('');
        const msgRef = collection(db, 'chats', chatId, 'messages');
        await addDoc(msgRef, {
            senderId: profile.id,
            type: 'text',
            text,
            createdAt: serverTimestamp(),
        });
        await updateDoc(doc(db, 'chats', chatId), {
            lastMessageText: text,
            lastMessageSenderId: profile.id,
            lastMessageAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });
    };

    const getTitle = () => {
        if (chat?.type === 'group') return chat.title ?? 'Group';
        if (otherUser) return otherUser.displayName;
        return 'Chat';
    };

    const getSubtitle = () => {
        if (chat?.type === 'group' && chat?.memberIds) {
            return `${chat.memberIds.length} participants`;
        }
        if (otherUser) {
            if (otherUser.online) return 'online';
            if (otherUser.lastSeen) {
                return `last seen at ${otherUser.lastSeen.toLocaleString()}`;
            }
        }
        return '';
    };

    // 🧨 Delete message: only if it's mine, and delete it globally (chat stays)
    const handleDeleteMessage = async () => {
        if (!chatId || !messageToDelete || !profile) return;

        // Extra safety: only allow deleting own messages
        if (messageToDelete.senderId !== profile.id) {
            setMessageToDelete(null);
            return;
        }

        setDeletingMessage(true);

        try {
            // Delete the message document (everyone loses this message)
            await deleteDoc(
                doc(db, 'chats', chatId, 'messages', messageToDelete.id)
            );

            // Recalculate last message for chat
            const lastQ = query(
                collection(db, 'chats', chatId, 'messages'),
                orderBy('createdAt', 'desc'),
                limit(1)
            );
            const lastSnap = await getDocs(lastQ);

            if (lastSnap.empty) {
                await updateDoc(doc(db, 'chats', chatId), {
                    lastMessageText: '',
                    lastMessageSenderId: null,
                    lastMessageAt: null,
                    updatedAt: serverTimestamp(),
                });
            } else {
                const last = lastSnap.docs[0].data() as any;
                await updateDoc(doc(db, 'chats', chatId), {
                    lastMessageText: last.text ?? '',
                    lastMessageSenderId: last.senderId,
                    lastMessageAt: last.createdAt ?? serverTimestamp(),
                    updatedAt: serverTimestamp(),
                });
            }
        } catch (e) {
            console.warn('Error deleting message', e);
        } finally {
            setDeletingMessage(false);
            setMessageToDelete(null);
        }
    };

    return (
        <SafeAreaView
            edges={['top', 'left', 'right']}
            style={{ flex: 1, backgroundColor: colors.background }}
        >
            {/* Header */}
            <View
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: spacing.lg,
                    paddingVertical: spacing.md,
                    borderBottomWidth: 1,
                    borderBottomColor: colors.border,
                }}
            >
                <Pressable onPress={() => navigation.goBack()}>
                    <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
                </Pressable>

                <View
                    style={{
                        marginLeft: spacing.md,
                        flexDirection: 'row',
                        alignItems: 'center',
                    }}
                >
                    <Avatar
                        name={getTitle()}
                        uri={chat?.type === 'group' ? chat.avatarUrl : otherUser?.avatarUrl}
                        size={36}
                    />
                    <View style={{ marginLeft: spacing.sm }}>
                        <Text
                            style={{
                                color: colors.textPrimary,
                                fontSize: 16,
                                fontWeight: '600',
                            }}
                        >
                            {getTitle()}
                        </Text>
                        {getSubtitle() ? (
                            <Text
                                style={{
                                    color: colors.textMuted,
                                    fontSize: 11,
                                }}
                            >
                                {getSubtitle()}
                            </Text>
                        ) : null}
                    </View>
                </View>

                {chat?.type === 'group' ? (
                    <Pressable
                        style={{ marginLeft: 'auto' }}
                        onPress={() => navigation.navigate('GroupSettings', { chatId: chat.id })}
                    >
                        <Ionicons
                            name="information-circle-outline"
                            size={24}
                            color={colors.textPrimary}
                        />
                    </Pressable>
                ) : null}
            </View>

            {/* Messages */}
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={80}
            >
                <FlatList
                    data={messages}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => {
                        const isOwn = item.senderId === profile?.id;
                        const showDetails = expandedMessageId === item.id;
                        return (
                            <MessageBubble
                                message={item}
                                isOwn={isOwn}
                                showDetails={showDetails}
                                onPress={() =>
                                    setExpandedMessageId((prev) =>
                                        prev === item.id ? null : item.id
                                    )
                                }
                                // 🔥 Only allow delete on *my* messages
                                onLongPress={
                                    isOwn ? () => setMessageToDelete(item) : undefined
                                }
                            />
                        );
                    }}
                    contentContainerStyle={{ paddingVertical: spacing.md }}
                />

                {/* Input */}
                <View
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        paddingHorizontal: spacing.lg,
                        paddingVertical: spacing.sm,
                        borderTopWidth: 1,
                        borderTopColor: colors.border,
                        backgroundColor: colors.backgroundElevated,
                    }}
                >
                    <Pressable onPress={() => null} style={{ marginRight: spacing.sm }}>
                        <Ionicons
                            name="add-circle-outline"
                            size={24}
                            color={colors.primarySoft}
                        />
                    </Pressable>

                    <TextInput
                        placeholder="Type a message"
                        placeholderTextColor={colors.textMuted}
                        style={{
                            flex: 1,
                            borderRadius: radius.lg,
                            borderWidth: 1,
                            borderColor: colors.border,
                            paddingHorizontal: spacing.md,
                            paddingVertical: spacing.sm,
                            color: colors.textPrimary,
                            marginRight: spacing.sm,
                        }}
                        value={input}
                        onChangeText={setInput}
                    />

                    <Pressable onPress={handleSend}>
                        <Ionicons name="send" size={24} color={colors.primary} />
                    </Pressable>
                </View>
            </KeyboardAvoidingView>

            {/* Pretty delete confirmation – only for my messages */}
            <ConfirmModal
                visible={!!messageToDelete}
                title="Delete your message?"
                message={
                    deletingMessage
                        ? 'Deleting message...'
                        : 'This message will be permanently removed from the conversation. The chat stays, but this message disappears.'
                }
                confirmText={deletingMessage ? 'Deleting...' : 'Delete'}
                danger
                onCancel={() =>
                    deletingMessage ? null : setMessageToDelete(null)
                }
                onConfirm={deletingMessage ? () => {} : handleDeleteMessage}
            />
        </SafeAreaView>
    );
};

export default ChatScreen;