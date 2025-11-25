// src/screens/main/ContactDetailsScreen.tsx
import React, { useEffect, useState } from 'react';
import {
    Pressable,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { colors, radius, spacing, typography } from '../../theme';
import Avatar from '../../components/Avatar';
import {
    collection,
    deleteDoc,
    doc,
    getDoc,
    setDoc,
} from 'firebase/firestore';
import { db } from '../../api/firebase';
import { useAuth } from '../../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import ConfirmModal from '../../components/ConfirmModal';

interface Params {
    contactUserId: string;
}

interface ContactDetails {
    id: string;
    displayName: string;
    phone: string;
    avatarUrl?: string;
    lastSeen?: Date | null;
    statusMessage?: string;
}

const ContactDetailsScreen: React.FC = () => {
    const route = useRoute<RouteProp<any>>();
    const { contactUserId } = route.params as Params;
    const navigation: any = useNavigation();
    const { profile } = useAuth();
    const [contact, setContact] = useState<ContactDetails | null>(null);
    const [editName, setEditName] = useState('');
    const [savingName, setSavingName] = useState(false);
    const [loading, setLoading] = useState(true);
    const [confirmDeleteVisible, setConfirmDeleteVisible] = useState(false);
    const [deletingContact, setDeletingContact] = useState(false);

    useEffect(() => {
        const load = async () => {
            if (!profile) return;
            try {
                const userSnap = await getDoc(doc(db, 'users', contactUserId));
                if (!userSnap.exists()) {
                    setLoading(false);
                    return;
                }
                const u = userSnap.data() as any;

                const contactRef = doc(
                    collection(db, 'users'),
                    profile.id,
                    'contacts',
                    contactUserId
                );
                const personalSnap = await getDoc(contactRef);

                let savedName: string | undefined;
                if (personalSnap.exists()) {
                    const c = personalSnap.data() as any;
                    savedName = c.displayName;
                }

                const displayName = savedName ?? u.displayName ?? u.phone;

                const c: ContactDetails = {
                    id: userSnap.id,
                    displayName,
                    phone: u.phone,
                    avatarUrl: u.avatarUrl,
                    lastSeen: u.lastSeen?.toDate ? u.lastSeen.toDate() : null,
                    statusMessage: u.statusMessage,
                };

                setContact(c);
                setEditName(displayName);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [contactUserId, profile?.id]);

    const handleSaveName = async () => {
        if (!profile || !contact) return;
        const name = editName.trim() || contact.phone;
        setSavingName(true);
        try {
            const ref = doc(db, 'users', profile.id, 'contacts', contactUserId);
            await setDoc(
                ref,
                {
                    contactUserId,
                    displayName: name,
                    phone: contact.phone,
                    avatarUrl: contact.avatarUrl ?? '',
                },
                { merge: true }
            );
            setContact((prev) =>
                prev ? { ...prev, displayName: name } : prev
            );
        } finally {
            setSavingName(false);
        }
    };

    const handleDeleteContact = async () => {
        if (!profile) return;
        setDeletingContact(true);
        try {
            const ref = doc(db, 'users', profile.id, 'contacts', contactUserId);
            await deleteDoc(ref);
            navigation.goBack();
        } catch (e) {
            console.warn('Error deleting contact', e);
        } finally {
            setDeletingContact(false);
            setConfirmDeleteVisible(false);
        }
    };

    if (loading) {
        return (
            <SafeAreaView
                edges={['top', 'left', 'right']}
                style={{ flex: 1, backgroundColor: colors.background }}
            >
                <Text
                    style={{
                        color: colors.textPrimary,
                        textAlign: 'center',
                        marginTop: spacing.xl,
                    }}
                >
                    Loading...
                </Text>
            </SafeAreaView>
        );
    }

    if (!contact) {
        return (
            <SafeAreaView
                edges={['top', 'left', 'right']}
                style={{ flex: 1, backgroundColor: colors.background }}
            >
                <Text
                    style={{
                        color: colors.textPrimary,
                        textAlign: 'center',
                        marginTop: spacing.xl,
                    }}
                >
                    Contact not found.
                </Text>
            </SafeAreaView>
        );
    }

    const lastSeenText = contact.lastSeen
        ? `last seen at ${contact.lastSeen.toLocaleString()}`
        : 'last seen recently';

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
                    Contact info
                </Text>
            </View>

            <View style={{ alignItems: 'center', marginTop: spacing.xl }}>
                <Avatar name={contact.displayName} uri={contact.avatarUrl} size={96} />
                <Text
                    style={{
                        color: colors.textPrimary,
                        fontSize: 20,
                        fontWeight: '600',
                        marginTop: spacing.sm,
                    }}
                >
                    {contact.displayName}
                </Text>
                <Text style={{ color: colors.textMuted, marginTop: 4 }}>{lastSeenText}</Text>
            </View>

            <View
                style={{
                    marginTop: spacing.xl,
                    paddingHorizontal: spacing.lg,
                }}
            >
                {/* Saved name (editable) */}
                <Text
                    style={{
                        color: colors.textSecondary,
                        fontSize: 13,
                        marginBottom: spacing.sm,
                    }}
                >
                    Saved name
                </Text>
                <View
                    style={{
                        backgroundColor: colors.backgroundElevated,
                        borderRadius: radius.lg,
                        padding: spacing.sm,
                        flexDirection: 'row',
                        alignItems: 'center',
                    }}
                >
                    <TextInput
                        value={editName}
                        onChangeText={setEditName}
                        placeholder="Contact name"
                        placeholderTextColor={colors.textMuted}
                        style={{
                            flex: 1,
                            color: colors.textPrimary,
                            paddingHorizontal: spacing.sm,
                            paddingVertical: spacing.sm,
                        }}
                    />
                    <Pressable
                        onPress={handleSaveName}
                        style={{
                            paddingHorizontal: spacing.md,
                            paddingVertical: spacing.sm,
                            borderRadius: radius.md,
                            backgroundColor: colors.primary,
                            opacity: savingName ? 0.7 : 1,
                        }}
                        disabled={savingName}
                    >
                        <Text
                            style={{
                                color: colors.textPrimary,
                                fontWeight: '600',
                            }}
                        >
                            {savingName ? 'Saving...' : 'Save'}
                        </Text>
                    </Pressable>
                </View>

                {/* Phone */}
                <Text
                    style={{
                        color: colors.textSecondary,
                        fontSize: 13,
                        marginBottom: spacing.sm,
                        marginTop: spacing.lg,
                    }}
                >
                    Phone
                </Text>
                <View
                    style={{
                        backgroundColor: colors.backgroundElevated,
                        borderRadius: radius.lg,
                        padding: spacing.lg,
                    }}
                >
                    <Text style={{ color: colors.textPrimary, fontSize: 16 }}>
                        {contact.phone}
                    </Text>
                </View>

                {/* Status */}
                <Text
                    style={{
                        color: colors.textSecondary,
                        fontSize: 13,
                        marginBottom: spacing.sm,
                        marginTop: spacing.lg,
                    }}
                >
                    Status
                </Text>
                <View
                    style={{
                        backgroundColor: colors.backgroundElevated,
                        borderRadius: radius.lg,
                        padding: spacing.lg,
                    }}
                >
                    <Text style={{ color: colors.textPrimary }}>
                        {contact.statusMessage ??
                            'Hey there! I am using BourouisWhatsApp.'}
                    </Text>
                </View>

                <View
                    style={{
                        marginTop: spacing.xl,
                    }}
                >
                    <Pressable
                        onPress={() =>
                            navigation.navigate('Chat', {
                                chatId: null,
                                contactUserId,
                            })
                        }
                        style={{
                            backgroundColor: colors.primary,
                            borderRadius: radius.lg,
                            paddingVertical: spacing.md,
                            alignItems: 'center',
                            marginBottom: spacing.md,
                        }}
                    >
                        <Text
                            style={{ color: colors.textPrimary, fontWeight: '600' }}
                        >
                            Message
                        </Text>
                    </Pressable>

                    <Pressable
                        onPress={() =>
                            // still a simple alert or stub – not a delete
                            // you can later replace with a call UI
                            null
                        }
                        style={{
                            backgroundColor: colors.backgroundElevated,
                            borderRadius: radius.lg,
                            paddingVertical: spacing.md,
                            alignItems: 'center',
                            marginBottom: spacing.md,
                        }}
                    >
                        <Text
                            style={{ color: colors.textPrimary, fontWeight: '600' }}
                        >
                            Call
                        </Text>
                    </Pressable>

                    <Pressable
                        onPress={() => setConfirmDeleteVisible(true)}
                        style={{
                            borderRadius: radius.lg,
                            borderWidth: 1,
                            borderColor: colors.danger,
                            paddingVertical: spacing.md,
                            alignItems: 'center',
                        }}
                    >
                        <Text style={{ color: colors.danger, fontWeight: '600' }}>
                            Delete contact
                        </Text>
                    </Pressable>
                </View>
            </View>

            <ConfirmModal
                visible={confirmDeleteVisible}
                title="Delete contact?"
                message={
                    deletingContact
                        ? 'Deleting contact...'
                        : 'This will remove this contact from your list. Chat history is kept until you delete the conversation.'
                }
                confirmText={deletingContact ? 'Deleting...' : 'Delete'}
                danger
                onCancel={() =>
                    deletingContact ? null : setConfirmDeleteVisible(false)
                }
                onConfirm={deletingContact ? () => {} : handleDeleteContact}
            />
        </SafeAreaView>
    );
};

export default ContactDetailsScreen;
