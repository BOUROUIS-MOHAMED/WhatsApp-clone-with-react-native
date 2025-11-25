// src/components/MessageBubble.tsx
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Message } from '../types';
import { colors, radius, spacing } from '../theme';

interface MessageBubbleProps {
    message: Message;
    isOwn: boolean;
    showDetails?: boolean;
    onPress?: () => void;
    onLongPress?: () => void;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({
                                                         message,
                                                         isOwn,
                                                         showDetails,
                                                         onPress,
                                                         onLongPress,
                                                     }) => {
    const timeLabel = message.createdAt
        ? message.createdAt.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
        })
        : '';

    return (
        <View
            style={{
                paddingHorizontal: spacing.lg,
                marginBottom: spacing.xs,
            }}
        >
            <Pressable
                onPress={onPress}
                onLongPress={onLongPress}
                style={{
                    alignSelf: isOwn ? 'flex-end' : 'flex-start',
                    maxWidth: '80%',
                }}
            >
                <View
                    style={{
                        backgroundColor: isOwn
                            ? colors.primarySoft
                            : colors.backgroundElevated,
                        borderRadius: radius.lg,
                        paddingHorizontal: spacing.md,
                        paddingVertical: spacing.sm,
                    }}
                >
                    {message.text ? (
                        <Text
                            style={{
                                color: colors.textPrimary,
                            }}
                        >
                            {message.text}
                        </Text>
                    ) : null}

                    {/* tiny time in the corner of bubble */}
                    {timeLabel ? (
                        <Text
                            style={{
                                color: colors.textMuted,
                                fontSize: 10,
                                textAlign: 'right',
                                marginTop: 2,
                            }}
                        >
                            {timeLabel}
                        </Text>
                    ) : null}
                </View>
            </Pressable>

            {showDetails && (
                <Text
                    style={{
                        marginTop: 4,
                        marginLeft: isOwn ? 0 : spacing.md,
                        marginRight: isOwn ? spacing.md : 0,
                        color: colors.textMuted,
                        fontSize: 11,
                        alignSelf: isOwn ? 'flex-end' : 'flex-start',
                    }}
                >
                    {isOwn ? 'You' : 'Message'} •{' '}
                    {message.createdAt
                        ? message.createdAt.toLocaleString()
                        : 'time unknown'}
                </Text>
            )}
        </View>
    );
};

export default MessageBubble;
