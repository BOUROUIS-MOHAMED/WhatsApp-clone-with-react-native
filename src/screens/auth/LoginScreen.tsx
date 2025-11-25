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

const LoginScreen: React.FC<Props> = ({ navigation }) => {
    const { signIn } = useAuth();
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleLogin = async () => {
        if (!phone || !password) {
            setError('Please enter phone and password');
            return;
        }
        setError(null);
        setSubmitting(true);
        try {
            await signIn(phone, password);
        } catch (e: any) {
            setError(e.message ?? 'Could not sign in');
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
                        BourouisWhatsApp
                    </Text>
                    <Text
                        style={{
                            color: colors.textSecondary,
                            fontSize: 14,
                            marginBottom: spacing.xl,
                        }}
                    >
                        Login with your phone number and password.
                    </Text>

                    <View
                        style={{
                            backgroundColor: colors.backgroundElevated,
                            borderRadius: radius.lg,
                            padding: spacing.lg,
                        }}
                    >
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
                            onPress={handleLogin}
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
                                {submitting ? 'Logging in...' : 'Login'}
                            </Text>
                        </Pressable>
                    </View>

                    <Pressable
                        style={{ marginTop: spacing.lg, alignItems: 'center' }}
                        onPress={() => navigation.navigate('Signup')}
                    >
                        <Text style={{ color: colors.textSecondary }}>
                            New here?{' '}
                            <Text style={{ color: colors.primarySoft, fontWeight: '600' }}>Create account</Text>
                        </Text>
                    </Pressable>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default LoginScreen;
