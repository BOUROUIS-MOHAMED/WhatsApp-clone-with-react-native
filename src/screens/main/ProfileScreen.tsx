// src/screens/main/ProfileScreen.tsx
import React, { useState, useEffect } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { colors, radius, spacing, typography } from '../../theme';
import Avatar from '../../components/Avatar';
import { collection, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../api/firebase';

const ProfileScreen: React.FC = () => {
    const { profile, signOut, loading,deleteMe} = useAuth();
    const [displayName, setDisplayName] = useState('');
    const [userEmail, setUserEmail] = useState('undefined');
    const [statusMessage, setStatusMessage] = useState(
        'Hey there! I am using BourouisWhatsApp.'
    );
    const [saving, setSaving] = useState(false);

    // Sync local state when profile is loaded
    useEffect(() => {
        if (profile) {
            setDisplayName(profile.displayName);
            setStatusMessage(
                profile.statusMessage ?? 'Please write a status message to get started.'
            );
            setUserEmail(profile.email??"unknown@unknown.com");
        }
    }, [profile]);

    if (loading) {
        return (
            <SafeAreaView
                edges={['top', 'left', 'right']}
                style={{
                    flex: 1,
                    backgroundColor: colors.background,
                    justifyContent: 'center',
                    alignItems: 'center',
                }}
            >
                <ActivityIndicator size="large" color={colors.primary} />
            </SafeAreaView>
        );
    }

    if (!profile) {
        return (
            <SafeAreaView
                edges={['top', 'left', 'right']}
                style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center' }}
            >
                <Text
                    style={{
                        color: colors.textPrimary,
                        textAlign: 'center',
                        marginHorizontal: spacing.lg,
                        fontSize: 16,
                    }}
                >
                    No profile data found. Try signing out and logging in again.
                </Text>
            </SafeAreaView>
        );
    }

    const handleSave = async () => {
        setSaving(true);
        try {
            const ref = doc(collection(db, 'users'), profile.id);
            await updateDoc(ref, {
                displayName,
                statusMessage,
                userEmail
            });
        } finally {
            setSaving(false);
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
                        marginBottom: spacing.lg,
                    }}
                >
                    Profile
                </Text>

                <View style={{ alignItems: 'center', marginBottom: spacing.xl }}>
                    <Avatar name={profile.displayName} uri={profile.avatarUrl} size={80} />
                    <Text
                        style={{
                            color: colors.textPrimary,
                            fontSize: 18,
                            fontWeight: '600',
                            marginTop: spacing.sm,
                        }}
                    >
                        {profile.displayName}
                    </Text>
                    <Text style={{ color: colors.textMuted, marginTop: 4 }}>
                        {profile.phone}
                    </Text>
                </View>

                <View
                    style={{
                        backgroundColor: colors.backgroundElevated,
                        borderRadius: radius.lg,
                        padding: spacing.lg,
                    }}
                >
                    <Text style={{ color: colors.textSecondary, marginBottom: 4 }}>
                        Display name
                    </Text>
                    <TextInput
                        value={displayName}
                        onChangeText={setDisplayName}
                        style={{
                            borderRadius: radius.md,
                            borderWidth: 1,
                            borderColor: colors.border,
                            paddingHorizontal: spacing.md,
                            paddingVertical: spacing.sm,
                            color: colors.textPrimary,
                            marginBottom: spacing.md,
                        }}
                    />

                    <Text style={{ color: colors.textSecondary, marginBottom: 4 }}>
                        Email
                    </Text>
                    <TextInput
                        value={userEmail}
                        onChangeText={setUserEmail}
                        style={{
                            borderRadius: radius.md,
                            borderWidth: 1,
                            borderColor: colors.border,
                            paddingHorizontal: spacing.md,
                            paddingVertical: spacing.sm,
                            color: colors.textPrimary,
                            marginBottom: spacing.md,
                        }}
                    />

                    <Text style={{ color: colors.textSecondary, marginBottom: 4 }}>
                        Status
                    </Text>
                    <TextInput
                        value={statusMessage}
                        onChangeText={setStatusMessage}
                        style={{
                            borderRadius: radius.md,
                            borderWidth: 1,
                            borderColor: colors.border,
                            paddingHorizontal: spacing.md,
                            paddingVertical: spacing.sm,
                            color: colors.textPrimary,
                        }}
                        multiline
                    />

                    <Pressable
                        onPress={handleSave}
                        style={{
                            marginTop: spacing.lg,
                            backgroundColor: colors.primary,
                            borderRadius: radius.md,
                            paddingVertical: spacing.md,
                            alignItems: 'center',
                            opacity: saving ? 0.7 : 1,
                        }}
                    >
                        <Text style={{ color: colors.textPrimary, fontWeight: '600' }}>
                            {saving ? 'Saving...' : 'Save'}
                        </Text>
                    </Pressable>
                </View>

                <Pressable
                    onPress={signOut}
                    style={{
                        marginTop: spacing.xl,
                        borderRadius: radius.md,
                        borderWidth: 1,

                        borderColor: colors.warning,
                        backgroundColor: colors.warning,
                        paddingVertical: spacing.md,
                        alignItems: 'center',
                    }}
                >
                    <Text style={{ color: colors.textPrimary, fontWeight: '600' }}>Sign out</Text>
                </Pressable>

                <Pressable
                    onPress={deleteMe}
                    style={{
                        marginTop: spacing.xl,
                        borderRadius: radius.md,
                        borderWidth: 1,
                        backgroundColor:colors.danger,
                        borderColor: colors.danger,
                        paddingVertical: spacing.md,
                        alignItems: 'center',
                    }}
                >
                    <Text style={{ color: colors.textPrimary , fontWeight: '600' }}>Delete</Text>
                </Pressable>
            </View>
        </SafeAreaView>
    );
};

export default ProfileScreen;
