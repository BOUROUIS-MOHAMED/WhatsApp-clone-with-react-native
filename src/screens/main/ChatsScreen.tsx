// src/screens/main/ChatsScreen.tsx
import React, { useEffect, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    onSnapshot,
    orderBy,
    query,
    where,
} from 'firebase/firestore';
import { db } from '../../api/firebase';
import { useAuth } from '../../context/AuthContext';
import { Chat, UserProfile } from '../../types';
import { colors, spacing, typography } from '../../theme';
import ChatListItem from '../../components/ChatListItem';
import FloatingActionButton from '../../components/FloatingActionButton';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import ConfirmModal from '../../components/ConfirmModal';

interface ChatWithDisplay extends Chat {
    displayTitle: string;
    displayAvatarUrl?: string;
}

const ChatsScreen: React.FC = () => {
    const { profile } = useAuth();
    const navigation: any = useNavigation();
    const [chats, setChats] = useState<ChatWithDisplay[]>([]);
    const [chatToDelete, setChatToDelete] = useState<ChatWithDisplay | null>(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        if (!profile) return;

        const q = query(
            collection(db, 'chats'),
            where('memberIds', 'array-contains', profile.id),
            orderBy('updatedAt', 'desc')
        );

        const unsub = onSnapshot(q, async (snap) => {
            const raw: Chat[] = snap.docs.map((d) => {
                const c = d.data() as any;
                return {
                    id: d.id,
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
            });

            const enhanced: ChatWithDisplay[] = [];

            for (const chat of raw) {
                if (chat.type === 'group') {
                    enhanced.push({
                        ...chat,
                        displayTitle: chat.title ?? 'Group',
                        displayAvatarUrl: chat.avatarUrl,
                    });
                } else {
                    // DIRECT CHAT
                    if (!profile) continue;
                    const allSelf = chat.memberIds.every((id) => id === profile.id);
                    let other: Partial<UserProfile> = {};

                    if (allSelf) {
                        other = {
                            displayName: profile.displayName,
                            phone: profile.phone,
                            avatarUrl: profile.avatarUrl,
                        };
                    } else {
                        const otherId = chat.memberIds.find((id) => id !== profile.id);
                        if (!otherId) continue;
                        const otherSnap = await getDoc(doc(db, 'users', otherId));
                        if (otherSnap.exists()) {
                            const d = otherSnap.data() as any;
                            other = {
                                displayName: d.displayName,
                                phone: d.phone,
                                avatarUrl: d.avatarUrl,
                            };
                        }
                    }

                    enhanced.push({
                        ...chat,
                        displayTitle:
                            (other.displayName as string) ??
                            (other.phone as string) ??
                            'User',
                        displayAvatarUrl: other.avatarUrl,
                    });
                }
            }

            setChats(enhanced);
        });

        return () => unsub();
    }, [profile?.id]);

    const confirmDeleteChat = (chat: ChatWithDisplay) => {
        setChatToDelete(chat);
    };

    const handleDeleteChat = async () => {
        if (!chatToDelete) return;
        setDeleting(true);

        try {
            // delete messages
            const msgsSnap = await getDocs(
                collection(db, 'chats', chatToDelete.id, 'messages')
            );
            await Promise.all(msgsSnap.docs.map((m) => deleteDoc(m.ref)));

            // delete chat
            await deleteDoc(doc(db, 'chats', chatToDelete.id));
        } catch (e) {
            console.warn('Error deleting chat', e);
        } finally {
            setDeleting(false);
            setChatToDelete(null);
        }
    };

    return (
        <SafeAreaView
            edges={['top', 'left', 'right']}
            style={{ flex: 1, backgroundColor: colors.background }}
        >
            <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.lg }}>
                <Text
                    style={{
                        color: colors.textPrimary,
                        fontSize: typography.h2,
                        fontWeight: '700',
                        marginBottom: spacing.sm,
                    }}
                >
                    Chats
                </Text>
                <Text
                    style={{
                        color: colors.textSecondary,
                        marginBottom: spacing.md,
                    }}
                >
                    All your conversations.
                </Text>
            </View>

            <FlatList
                data={chats}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => {
                    const isGroup = item.type === 'group';
                    const otherId = !isGroup
                        ? item.memberIds.find((id) => id !== profile?.id)
                        : null;

                    return (
                        <ChatListItem
                            title={item.displayTitle}
                            subtitle={item.lastMessageText}
                            avatarUri={item.displayAvatarUrl}
                            isGroup={isGroup}
                            lastMessageTime={
                                item.lastMessageAt
                                    ? item.lastMessageAt.toLocaleTimeString([], {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                    })
                                    : undefined
                            }
                            onPress={() => navigation.navigate('Chat', { chatId: item.id })}
                            onAvatarPress={() => {
                                if (isGroup) {
                                    navigation.navigate('GroupSettings', { chatId: item.id });
                                } else if (otherId) {
                                    navigation.navigate('ContactDetails', {
                                        contactUserId: otherId,
                                    });
                                }
                            }}
                            onLongPress={() => confirmDeleteChat(item)}
                            onSwipeDelete={() => confirmDeleteChat(item)}
                        />
                    );
                }}
                ListEmptyComponent={
                    <Text
                        style={{
                            color: colors.textMuted,
                            textAlign: 'center',
                            marginTop: spacing.xl,
                        }}
                    >
                        No chats yet. Start one with the button below.
                    </Text>
                }
                contentContainerStyle={{ paddingBottom: spacing.xl * 2 }}
            />

            <FloatingActionButton
                icon={
                    <Ionicons
                        name="chatbubble-ellipses-outline"
                        size={24}
                        color={colors.textPrimary}
                    />
                }
                onPress={() => navigation.navigate('NewChat')}
            />

            <ConfirmModal
                visible={!!chatToDelete}
                title="Delete conversation?"
                message={
                    deleting
                        ? 'Deleting conversation...'
                        : 'This will permanently delete this chat and all its messages.'
                }
                confirmText={deleting ? 'Deleting...' : 'Delete'}
                danger
                onCancel={() => (deleting ? null : setChatToDelete(null))}
                onConfirm={deleting ? () => {} : handleDeleteChat}
            />
        </SafeAreaView>
    );
};

export default ChatsScreen;
