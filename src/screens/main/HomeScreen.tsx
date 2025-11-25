import React, { useEffect, useState } from 'react';
import { FlatList, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { collection, doc, getDoc, getDocs, limit, orderBy, query, where } from 'firebase/firestore';
import { db } from '../../api/firebase';
import { useAuth } from '../../context/AuthContext';
import { Call, Chat, Contact, UserProfile } from '../../types';
import { colors, radius, spacing, typography } from '../../theme';
import ContactListItem from '../../components/ContactListItem';
import ChatListItem from '../../components/ChatListItem';
import FloatingActionButton from '../../components/FloatingActionButton';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

const HomeScreen: React.FC = () => {
    const { profile } = useAuth();
    const navigation: any = useNavigation();
    const [favoriteContacts, setFavoriteContacts] = useState<Contact[]>([]);
    const [favoriteChats, setFavoriteChats] = useState<Chat[]>([]);
    const [recentCalls, setRecentCalls] = useState<Call[]>([]);
    const [search, setSearch] = useState('');

    useEffect(() => {
        if (!profile) return;
        const load = async () => {
            const userRef = doc(collection(db, 'users'), profile.id);
            const snap = await getDoc(userRef);
            if (!snap.exists()) return;
            const data = snap.data();
            const favoriteContactIds: string[] = data.favoriteContactIds ?? [];
            const favoriteChatIds: string[] = data.favoriteChatIds ?? [];

            const contactsCol = collection(db, 'users', profile.id, 'contacts');

            if (favoriteContactIds.length) {
                const favoriteDocs = await Promise.all(
                    favoriteContactIds.slice(0, 5).map(async (id) => {
                        const docRef = doc(contactsCol, id);
                        const cSnap = await getDoc(docRef);
                        if (!cSnap.exists()) return null;
                        const cData = cSnap.data();
                        const contact: Contact = {
                            id: cSnap.id,
                            contactUserId: cData.contactUserId,
                            displayName: cData.displayName,
                            phone: cData.phone,
                            avatarUrl: cData.avatarUrl,
                            isFavorite: true,
                            createdAt: cData.createdAt?.toDate ? cData.createdAt.toDate() : null,
                        };
                        return contact;
                    })
                );
                setFavoriteContacts(favoriteDocs.filter(Boolean) as Contact[]);
            } else {
                setFavoriteContacts([]);
            }

            if (favoriteChatIds.length) {
                const chatsSnap = await getDocs(
                    query(
                        collection(db, 'chats'),
                        where('__name__', 'in', favoriteChatIds.slice(0, 5))
                    )
                );
                const chats: Chat[] = chatsSnap.docs.map((d) => {
                    const cData = d.data() as any;
                    return {
                        id: d.id,
                        type: cData.type,
                        title: cData.title,
                        avatarUrl: cData.avatarUrl,
                        memberIds: cData.memberIds ?? [],
                        adminId: cData.adminId,
                        lastMessageText: cData.lastMessageText,
                        lastMessageSenderId: cData.lastMessageSenderId,
                        lastMessageAt: cData.lastMessageAt?.toDate
                            ? cData.lastMessageAt.toDate()
                            : null,
                        createdById: cData.createdById,
                        createdAt: cData.createdAt?.toDate ? cData.createdAt.toDate() : null,
                        updatedAt: cData.updatedAt?.toDate ? cData.updatedAt.toDate() : null,
                    };
                });
                setFavoriteChats(chats);
            } else {
                setFavoriteChats([]);
            }

            const callsQ = query(
                collection(db, 'calls'),
                where('participants', 'array-contains', profile.id),
                orderBy('startedAt', 'desc'),
                limit(15)
            );
            const callsSnap = await getDocs(callsQ);
            const calls: Call[] = callsSnap.docs.map((d) => {
                const c = d.data() as any;
                return {
                    id: d.id,
                    participants: c.participants ?? [],
                    fromUserId: c.fromUserId,
                    toUserId: c.toUserId,
                    type: c.type,
                    status: c.status,
                    startedAt: c.startedAt?.toDate ? c.startedAt.toDate() : null,
                    endedAt: c.endedAt?.toDate ? c.endedAt.toDate() : null,
                };
            });
            setRecentCalls(calls);
        };

        load();
    }, [profile?.id]);

    const filteredFavoriteContacts = favoriteContacts.filter((c) =>
        c.displayName.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
            <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.lg }}>
                <Text
                    style={{
                        color: colors.textPrimary,
                        fontSize: typography.h2,
                        fontWeight: '700',
                        marginBottom: spacing.sm,
                    }}
                >
                    Home
                </Text>
                <Text
                    style={{
                        color: colors.textSecondary,
                        marginBottom: spacing.md,
                    }}
                >
                    Favorite people, groups and your recent calls.
                </Text>

                <View
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: colors.backgroundElevated,
                        borderRadius: radius.lg,
                        paddingHorizontal: spacing.md,
                    }}
                >
                    <Ionicons
                        name="search-outline"
                        size={18}
                        color={colors.textMuted}
                        style={{ marginRight: spacing.sm }}
                    />
                    <TextInput
                        placeholder="Search favorite contacts..."
                        placeholderTextColor={colors.textMuted}
                        style={{
                            flex: 1,
                            paddingVertical: spacing.sm,
                            color: colors.textPrimary,
                        }}
                        value={search}
                        onChangeText={setSearch}
                    />
                </View>
            </View>

            <FlatList
                style={{ marginTop: spacing.md }}
                ListHeaderComponent={
                    <>
                        <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.md }}>
                            <Text
                                style={{
                                    color: colors.textSecondary,
                                    fontSize: 13,
                                    marginBottom: spacing.sm,
                                }}
                            >
                                Favorite contacts
                            </Text>
                        </View>
                        {filteredFavoriteContacts.length === 0 ? (
                            <Text
                                style={{
                                    color: colors.textMuted,
                                    fontSize: 12,
                                    marginLeft: spacing.lg,
                                    marginBottom: spacing.md,
                                }}
                            >
                                You don&apos;t have favorite contacts yet.
                            </Text>
                        ) : (
                            filteredFavoriteContacts.map((contact) => (
                                <ContactListItem
                                    key={contact.id}
                                    contact={contact}
                                    onPress={() =>
                                        navigation.navigate('Chat', {
                                            chatId: null,
                                            contactUserId: contact.contactUserId,
                                        })
                                    }
                                    onAvatarPress={() =>
                                        navigation.navigate('ContactDetails', {
                                            contactUserId: contact.contactUserId,
                                        })
                                    }
                                />
                            ))
                        )}

                        <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.lg }}>
                            <Text
                                style={{
                                    color: colors.textSecondary,
                                    fontSize: 13,
                                    marginBottom: spacing.sm,
                                }}
                            >
                                Favorite groups
                            </Text>
                        </View>
                        {favoriteChats.length === 0 ? (
                            <Text
                                style={{
                                    color: colors.textMuted,
                                    fontSize: 12,
                                    marginLeft: spacing.lg,
                                    marginBottom: spacing.md,
                                }}
                            >
                                Pin your favorite groups to see them here.
                            </Text>
                        ) : (
                            favoriteChats.map((chat) => (
                                <ChatListItem
                                    key={chat.id}
                                    title={chat.title ?? 'Group'}
                                    subtitle={chat.lastMessageText}
                                    avatarUri={chat.avatarUrl}
                                    isGroup={chat.type === 'group'}
                                    lastMessageTime={
                                        chat.lastMessageAt
                                            ? chat.lastMessageAt.toLocaleTimeString([], {
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })
                                            : undefined
                                    }
                                    onPress={() => navigation.navigate('Chat', { chatId: chat.id })}
                                    onAvatarPress={() =>
                                        navigation.navigate('GroupSettings', {
                                            chatId: chat.id,
                                        })
                                    }
                                />
                            ))
                        )}

                        <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.lg }}>
                            <Text
                                style={{
                                    color: colors.textSecondary,
                                    fontSize: 13,
                                    marginBottom: spacing.sm,
                                }}
                            >
                                Recent calls
                            </Text>
                        </View>
                        {recentCalls.length === 0 ? (
                            <Text
                                style={{
                                    color: colors.textMuted,
                                    fontSize: 12,
                                    marginLeft: spacing.lg,
                                    marginBottom: spacing.md,
                                }}
                            >
                                Your last calls will appear here.
                            </Text>
                        ) : (
                            recentCalls.map((call) => (
                                <View
                                    key={call.id}
                                    style={{
                                        paddingHorizontal: spacing.lg,
                                        paddingVertical: spacing.sm,
                                        flexDirection: 'row',
                                        justifyContent: 'space-between',
                                    }}
                                >
                                    <Text style={{ color: colors.textPrimary, fontSize: 14 }}>
                                        {call.type === 'audio' ? 'Audio' : 'Video'} call
                                    </Text>
                                    <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                                        {call.startedAt
                                            ? call.startedAt.toLocaleTimeString([], {
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })
                                            : ''}
                                    </Text>
                                </View>
                            ))
                        )}
                    </>
                }
                data={[]}
                renderItem={null}
                keyExtractor={() => 'x'}
            />

            <FloatingActionButton
                icon={<Ionicons name="call-outline" size={24} color={colors.textPrimary} />}
                onPress={() => {
                    // TODO: open "New call" UI. For now, go to Contacts to start a call from contact.
                    navigation.navigate('ContactsTab');
                }}
            />
        </SafeAreaView>
    );
};

export default HomeScreen;
