// src/components/ConfirmModal.tsx
import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '../theme';

interface ConfirmModalProps {
    visible: boolean;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    danger?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
                                                       visible,
                                                       title,
                                                       message,
                                                       confirmText = 'Delete',
                                                       cancelText = 'Cancel',
                                                       danger = true,
                                                       onConfirm,
                                                       onCancel,
                                                   }) => {
    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onCancel}
        >
            <View
                style={{
                    flex: 1,
                    backgroundColor: '#00000099',
                    justifyContent: 'center',
                    alignItems: 'center',
                }}
            >
                <View
                    style={{
                        width: '85%',
                        backgroundColor: colors.backgroundElevated,
                        borderRadius: radius.xl,
                        padding: spacing.lg,
                    }}
                >
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            marginBottom: spacing.md,
                        }}
                    >
                        <View
                            style={{
                                backgroundColor: danger ? '#7F1D1D33' : '#0F172A',
                                borderRadius: 999,
                                padding: spacing.sm,
                                marginRight: spacing.sm,
                            }}
                        >
                            <Ionicons
                                name={danger ? 'trash-outline' : 'alert-circle-outline'}
                                size={20}
                                color={danger ? colors.danger : colors.primary}
                            />
                        </View>

                        <Text
                            style={{
                                color: colors.textPrimary,
                                fontSize: typography.h3,
                                fontWeight: '700',
                            }}
                        >
                            {title}
                        </Text>
                    </View>

                    <Text
                        style={{
                            color: colors.textSecondary,
                            marginBottom: spacing.lg,
                        }}
                    >
                        {message}
                    </Text>

                    <View
                        style={{
                            flexDirection: 'row',
                            justifyContent: 'flex-end',
                        }}
                    >
                        <Pressable
                            onPress={onCancel}
                            style={{
                                paddingVertical: spacing.sm,
                                paddingHorizontal: spacing.lg,
                                marginRight: spacing.sm,
                                borderRadius: radius.lg,
                            }}
                        >
                            <Text
                                style={{
                                    color: colors.textSecondary,
                                    fontWeight: '500',
                                }}
                            >
                                {cancelText}
                            </Text>
                        </Pressable>

                        <Pressable
                            onPress={onConfirm}
                            style={{
                                paddingVertical: spacing.sm,
                                paddingHorizontal: spacing.lg,
                                borderRadius: radius.lg,
                                backgroundColor: danger ? colors.danger : colors.primary,
                            }}
                        >
                            <Text
                                style={{
                                    color: colors.textPrimary,
                                    fontWeight: '600',
                                }}
                            >
                                {confirmText}
                            </Text>
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

export default ConfirmModal;
