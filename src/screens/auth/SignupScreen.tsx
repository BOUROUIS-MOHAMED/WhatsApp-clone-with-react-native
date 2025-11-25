import React, { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, radius, spacing, typography } from '../../theme';
import { useAuth } from '../../context/AuthContext';

type Props = NativeStackScreenProps<any>;

const SignupScreen: React.FC<Props> = ({ navigation }) => {
    const { signUp } = useAuth();
    const [phone, setPhone] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [password, setPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSignup = async () => {
        if (!phone || !displayName || !password) {
            setError('Please fill all fields');
            return;
        }
        setError(null);
        setSubmitting(true);
        try {
            await signUp(phone, password, displayName);
            navigation.replace('Login');
        } catch (e: any) {
            setError(e.message ?? 'Could not create account');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <View
                    style={{
                        flex: 1,
                        paddingHorizontal: spacing.xl,
                        justifyContent: 'center',
                    }}
                >
                    <Text
                        style={{
                            color: colors.primarySoft,
                            fontSize: typography.h1,
                            fontWeight: '700',
                            marginBottom: spacing.sm,
                        }}
                    >
                        Create account
                    </Text>
                    <Text
                        style={{
                            color: colors.textSecondary,
                            fontSize: 14,
                            marginBottom: spacing.xl,
                        }}
                    >
                        Sign up to start chatting with your contacts.
                    </Text>

                    <View
                        style={{
                            backgroundColor: colors.backgroundElevated,
                            borderRadius: radius.lg,
                            padding: spacing.lg,
                        }}
                    >
                        <Text style={{ color: colors.textSecondary, marginBottom: 4 }}>Full name</Text>
                        <TextInput
                            placeholder="Your name"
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
                            value={displayName}
                            onChangeText={setDisplayName}
                        />

                        <Text style={{ color: colors.textSecondary, marginBottom: 4 }}>Phone number</Text>
                        <TextInput
                            placeholder="+216 20 000 000"
                            placeholderTextColor={colors.textMuted}
                            keyboardType="phone-pad"
                            style={{
                                borderRadius: radius.md,
                                borderWidth: 1,
                                borderColor: colors.border,
                                paddingHorizontal: spacing.md,
                                paddingVertical: spacing.sm,
                                color: colors.textPrimary,
                                marginBottom: spacing.md,
                            }}
                            value={phone}
                            onChangeText={setPhone}
                        />

                        <Text style={{ color: colors.textSecondary, marginBottom: 4 }}>Password</Text>
                        <TextInput
                            placeholder="••••••••"
                            placeholderTextColor={colors.textMuted}
                            secureTextEntry
                            style={{
                                borderRadius: radius.md,
                                borderWidth: 1,
                                borderColor: colors.border,
                                paddingHorizontal: spacing.md,
                                paddingVertical: spacing.sm,
                                color: colors.textPrimary,
                                marginBottom: spacing.md,
                            }}
                            value={password}
                            onChangeText={setPassword}
                        />

                        {error ? (
                            <Text style={{ color: colors.danger, marginBottom: spacing.sm, fontSize: 12 }}>
                                {error}
                            </Text>
                        ) : null}

                        <Pressable
                            onPress={handleSignup}
                            disabled={submitting}
                            style={{
                                marginTop: spacing.sm,
                                backgroundColor: colors.primary,
                                borderRadius: radius.md,
                                paddingVertical: spacing.md,
                                alignItems: 'center',
                                opacity: submitting ? 0.7 : 1,
                            }}
                        >
                            <Text style={{ color: colors.textPrimary, fontWeight: '600', fontSize: 15 }}>
                                {submitting ? 'Creating...' : 'Sign up'}
                            </Text>
                        </Pressable>
                    </View>

                    <Pressable
                        style={{ marginTop: spacing.lg, alignItems: 'center' }}
                        onPress={() => navigation.goBack()}
                    >
                        <Text style={{ color: colors.textSecondary }}>
                            Already have an account?{' '}
                            <Text style={{ color: colors.primarySoft, fontWeight: '600' }}>Login</Text>
                        </Text>
                    </Pressable>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default SignupScreen;
