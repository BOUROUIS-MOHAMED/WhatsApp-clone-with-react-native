// src/screens/main/NewChatScreen.tsx
import React, { useEffect, useState } from 'react';
import {
    FlatList,
    Pressable,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { Contact } from '../../types';
import { colors, radius, spacing, typography } from '../../theme';
import { collection, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../api/firebase';
import ContactListItem from '../../components/ContactListItem';
import { Ionicons } from '@expo/vector-icons';

type Mode = 'direct' | 'group';

const NewChatScreen: React.FC = () => {
    const { profile } = useAuth();
    const navigation: any = useNavigation();
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [mode, setMode] = useState<Mode>('direct');
    const [search, setSearch] = useState('');
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [groupName, setGroupName] = useState('');

    useEffect(() => {
        if (!profile) return;
        const load = async () => {
            const snap = await getDocs(collection(db, 'users', profile.id, 'contacts'));
            const list: Contact[] = snap.docs.map((d) => {
                const c = d.data() as any;
                return {
                    id: d.id,
                    contactUserId: c.contactUserId,
                    displayName: c.displayName,
                    phone: c.phone,
                    avatarUrl: c.avatarUrl,
                    isFavorite: c.isFavorite ?? false,
                    createdAt: c.createdAt?.toDate ? c.createdAt.toDate() : null,
                };
            });
            setContacts(list);
        };
        load();
    }, [profile?.id]);

    const filtered = contacts.filter((c) =>
        c.displayName.toLowerCase().includes(search.toLowerCase())
    );

    const toggleSelect = (id: string) => {
        if (mode === 'direct') {
            setSelectedIds([id]);
        } else {
            setSelectedIds((prev) =>
                prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
            );
        }
    };

    const handleCreate = async () => {
        if (!profile) return;
        if (mode === 'direct') {
            if (!selectedIds[0]) return;
            navigation.replace('Chat', {
                chatId: null,
                contactUserId: selectedIds[0],
            });
            return;
        }
        if (!groupName.trim() || selectedIds.length === 0) return;

        const memberIds = [profile.id, ...selectedIds];
        const chatRef = await addDoc(collection(db, 'chats'), {
            type: 'group',
            title: groupName.trim(),
            memberIds,
            adminId: profile.id,
            createdById: profile.id,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });
        navigation.replace('Chat', { chatId: chatRef.id });
    };

    return (
        <SafeAreaView
            edges={['top', 'left', 'right']}
            style={{ flex: 1, backgroundColor: colors.background }}
        >
            <View
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: spacing.lg,
                    paddingTop: spacing.lg,
                    paddingBottom: spacing.md,
                }}
            >
                <Pressable onPress={() => navigation.goBack()}>
                    <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
                </Pressable>
                <Text
                    style={{
                        color: colors.textPrimary,
                        fontSize: typography.h2,
                        fontWeight: '700',
                        marginLeft: spacing.md,
                    }}
                >
                    New chat
                </Text>
            </View>

            <View style={{ paddingHorizontal: spacing.lg }}>
                <View
                    style={{
                        flexDirection: 'row',
                        backgroundColor: colors.backgroundElevated,
                        borderRadius: radius.lg,
                        padding: spacing.sm,
                        marginBottom: spacing.md,
                    }}
                >
                    <Pressable
                        onPress={() => {
                            setMode('direct');
                            setSelectedIds([]);
                        }}
                        style={{
                            flex: 1,
                            borderRadius: radius.md,
                            paddingVertical: spacing.sm,
                            alignItems: 'center',
                            backgroundColor:
                                mode === 'direct' ? colors.primary : 'transparent',
                        }}
                    >
                        <Text
                            style={{
                                color:
                                    mode === 'direct' ? colors.textPrimary : colors.textSecondary,
                                fontWeight: '600',
                            }}
                        >
                            Direct
                        </Text>
                    </Pressable>
                    <Pressable
                        onPress={() => {
                            setMode('group');
                            setSelectedIds([]);
                        }}
                        style={{
                            flex: 1,
                            borderRadius: radius.md,
                            paddingVertical: spacing.sm,
                            alignItems: 'center',
                            backgroundColor:
                                mode === 'group' ? colors.primary : 'transparent',
                        }}
                    >
                        <Text
                            style={{
                                color:
                                    mode === 'group' ? colors.textPrimary : colors.textSecondary,
                                fontWeight: '600',
                            }}
                        >
                            Group
                        </Text>
                    </Pressable>
                </View>

                {mode === 'group' && (
                    <TextInput
                        placeholder="Group name"
                        placeholderTextColor={colors.textMuted}
                        style={{
                            borderRadius: radius.md,
                            borderWidth: 1,
                            borderColor: colors.border,
                            paddingHorizontal: spacing.md,
                            paddingVertical: spacing.sm,
                            color: colors.textPrimary,
                            marginBottom: spacing.md,
                        }}
                        value={groupName}
                        onChangeText={setGroupName}
                    />
                )}

                <View
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: colors.backgroundElevated,
                        borderRadius: radius.lg,
                        paddingHorizontal: spacing.md,
                        marginBottom: spacing.md,
                    }}
                >
                    <Ionicons
                        name="search-outline"
                        size={18}
                        color={colors.textMuted}
                        style={{ marginRight: spacing.sm }}
                    />
                    <TextInput
                        placeholder="Search contacts..."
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
                data={filtered}
                keyExtractor={(item) => item.contactUserId}
                renderItem={({ item }) => (
                    <Pressable onPress={() => toggleSelect(item.contactUserId)}>
                        <View
                            style={{
                                backgroundColor: selectedIds.includes(item.contactUserId)
                                    ? '#0F172A'
                                    : 'transparent',
                            }}
                        >
                            <ContactListItem
                                contact={item}
                                onPress={() => toggleSelect(item.contactUserId)}
                                onAvatarPress={() => toggleSelect(item.contactUserId)}
                            />
                        </View>
                    </Pressable>
                )}
            />

            <View
                style={{
                    paddingHorizontal: spacing.lg,
                    paddingVertical: spacing.md,
                    borderTopWidth: 1,
                    borderTopColor: colors.border,
                }}
            >
                <Pressable
                    onPress={handleCreate}
                    style={{
                        backgroundColor: colors.primary,
                        borderRadius: radius.lg,
                        alignItems: 'center',
                        paddingVertical: spacing.md,
                    }}
                >
                    <Text style={{ color: colors.textPrimary, fontWeight: '600' }}>
                        {mode === 'direct'
                            ? 'Start chat'
                            : `Create group (${selectedIds.length} selected)`}
                    </Text>
                </Pressable>
            </View>
        </SafeAreaView>
    );
};

export default NewChatScreen;
