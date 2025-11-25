import React, { useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { colors, radius, spacing, typography } from '../../theme';
import { Chat, UserProfile } from '../../types';
import { collection, doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../api/firebase';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../../components/Avatar';
import { Ionicons } from '@expo/vector-icons';

interface Params {
    chatId: string;
}

const GroupSettingsScreen: React.FC = () => {
    const route = useRoute<RouteProp<any>>();
    const navigation: any = useNavigation();
    const { chatId } = route.params as Params;
    const { profile } = useAuth();
    const [chat, setChat] = useState<Chat | null>(null);
    const [members, setMembers] = useState<UserProfile[]>([]);

    useEffect(() => {
        const load = async () => {
            const snap = await getDoc(doc(db, 'chats', chatId));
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

            const users: UserProfile[] = [];
            for (const uid of mapped.memberIds) {
                const usnap = await getDoc(doc(db, 'users', uid));
                if (usnap.exists()) {
                    const d = usnap.data() as any;
                    users.push({
                        id: usnap.id,
                        phone: d.phone,
                        displayName: d.displayName ?? d.phone,
                        avatarUrl: d.avatarUrl,
                        statusMessage: d.statusMessage,
                        lastSeen: d.lastSeen?.toDate ? d.lastSeen.toDate() : null,
                        online: d.online,
                    });
                }
            }
            setMembers(users);
        };
        load();
    }, [chatId]);

    const isAdmin = chat && profile && chat.adminId === profile.id;

    const handleMakeAdmin = async (userId: string) => {
        if (!chat) return;
        await updateDoc(doc(db, 'chats', chat.id), {
            adminId: userId,
        });
        setChat({ ...chat, adminId: userId });
    };

    const handleRemoveMember = async (userId: string) => {
        if (!chat) return;
        const newMembers = chat.memberIds.filter((id) => id !== userId);
        await updateDoc(doc(db, 'chats', chat.id), {
            memberIds: newMembers,
        });
        setChat({ ...chat, memberIds: newMembers });
        setMembers((prev) => prev.filter((m) => m.id !== userId));
    };

    const handleExitGroup = async () => {
        if (!chat || !profile) return;
        const newMembers = chat.memberIds.filter((id) => id !== profile.id);
        const updates: any = { memberIds: newMembers };
        if (chat.adminId === profile.id && newMembers.length > 0) {
            updates.adminId = newMembers[0];
        }
        await updateDoc(doc(db, 'chats', chat.id), updates);
        navigation.goBack();
    };

    if (!chat) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
                <Text style={{ color: colors.textPrimary, textAlign: 'center', marginTop: spacing.xl }}>
                    Loading...
                </Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
            <View
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: spacing.lg,
                    paddingTop: spacing.lg,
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
                    Group settings
                </Text>
            </View>

            <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.lg }}>
                <Text
                    style={{
                        color: colors.textPrimary,
                        fontSize: 18,
                        fontWeight: '600',
                        marginBottom: 4,
                    }}
                >
                    {chat.title ?? 'Group'}
                </Text>
                <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
                    {chat.memberIds.length} participants
                </Text>
            </View>

            <View style={{ marginTop: spacing.lg, paddingHorizontal: spacing.lg }}>
                <Text
                    style={{
                        color: colors.textSecondary,
                        fontSize: 13,
                        marginBottom: spacing.sm,
                    }}
                >
                    Members
                </Text>
            </View>

            <FlatList
                data={members}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => {
                    const isMemberAdmin = chat.adminId === item.id;
                    return (
                        <View
                            style={{
                                paddingHorizontal: spacing.lg,
                                paddingVertical: spacing.sm,
                                flexDirection: 'row',
                                alignItems: 'center',
                            }}
                        >
                            <Avatar name={item.displayName} uri={item.avatarUrl} size={40} />
                            <View style={{ marginLeft: spacing.md, flex: 1 }}>
                                <Text style={{ color: colors.textPrimary, fontSize: 15 }}>
                                    {item.displayName}
                                </Text>
                                <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                                    {isMemberAdmin ? 'Admin' : 'Member'}
                                </Text>
                            </View>
                            {isAdmin && !isMemberAdmin && (
                                <>
                                    <Pressable
                                        onPress={() => handleMakeAdmin(item.id)}
                                        style={{ marginRight: spacing.md }}
                                    >
                                        <Ionicons
                                            name="star-outline"
                                            size={20}
                                            color={colors.primary}
                                        />
                                    </Pressable>
                                    <Pressable onPress={() => handleRemoveMember(item.id)}>
                                        <Ionicons
                                            name="remove-circle-outline"
                                            size={20}
                                            color={colors.danger}
                                        />
                                    </Pressable>
                                </>
                            )}
                        </View>
                    );
                }}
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
                    onPress={() =>
                        Alert.alert(
                            'Exit group',
                            'You will leave this group. Continue?',
                            [
                                { text: 'Cancel', style: 'cancel' },
                                { text: 'Exit', style: 'destructive', onPress: handleExitGroup },
                            ]
                        )
                    }
                    style={{
                        borderRadius: radius.lg,
                        borderWidth: 1,
                        borderColor: colors.danger,
                        paddingVertical: spacing.md,
                        alignItems: 'center',
                    }}
                >
                    <Text style={{ color: colors.danger, fontWeight: '600' }}>Exit group</Text>
                </Pressable>
            </View>
        </SafeAreaView>
    );
};

export default GroupSettingsScreen;
