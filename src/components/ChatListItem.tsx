// src/components/ChatListItem.tsx
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { RectButton, Swipeable } from 'react-native-gesture-handler';
import Avatar from './Avatar';
import { colors, radius, spacing, typography } from '../theme';
import { Ionicons } from '@expo/vector-icons';

interface ChatListItemProps {
    title: string;
    subtitle?: string;
    avatarUri?: string;
    isGroup?: boolean;
    lastMessageTime?: string;
    onPress?: () => void;
    onAvatarPress?: () => void;
    onLongPress?: () => void;
    onSwipeDelete?: () => void;
}

const ChatListItem: React.FC<ChatListItemProps> = ({
                                                       title,
                                                       subtitle,
                                                       avatarUri,
                                                       isGroup,
                                                       lastMessageTime,
                                                       onPress,
                                                       onAvatarPress,
                                                       onLongPress,
                                                       onSwipeDelete,
                                                   }) => {
    const renderRightActions = () => {
        if (!onSwipeDelete) return null;
        return (
            <RectButton
                style={{
                    backgroundColor: colors.danger,
                    justifyContent: 'center',
                    alignItems: 'center',
                    width: 80,
                    marginVertical: 2,
                    borderRadius: radius.lg,
                }}
                onPress={onSwipeDelete}
            >
                <Ionicons name="trash-outline" size={22} color={colors.textPrimary} />
                <Text
                    style={{
                        color: colors.textPrimary,
                        fontSize: 11,
                        marginTop: 2,
                    }}
                >
                    Delete
                </Text>
            </RectButton>
        );
    };

    return (
        <Swipeable
            renderRightActions={onSwipeDelete ? renderRightActions : undefined}
            overshootRight={false}
        >
            <Pressable
                onPress={onPress}
                onLongPress={onLongPress}
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: spacing.lg,
                    paddingVertical: spacing.md,
                }}
            >
                <Pressable onPress={onAvatarPress}>
                    <Avatar name={title} uri={avatarUri} size={48} />
                </Pressable>

                <View style={{ marginLeft: spacing.md, flex: 1 }}>
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                        }}
                    >
                        <Text
                            numberOfLines={1}
                            style={{
                                color: colors.textPrimary,
                                fontSize: 15,
                                fontWeight: '600',
                                flex: 1,
                            }}
                        >
                            {title}
                        </Text>
                        {lastMessageTime && (
                            <Text
                                style={{
                                    color: colors.textMuted,
                                    fontSize: 11,
                                    marginLeft: spacing.sm,
                                }}
                            >
                                {lastMessageTime}
                            </Text>
                        )}
                    </View>

                    <View
                        style={{
                            marginTop: 2,
                            flexDirection: 'row',
                            alignItems: 'center',
                        }}
                    >
                        {isGroup && (
                            <Ionicons
                                name="people-outline"
                                size={14}
                                color={colors.textMuted}
                                style={{ marginRight: 4 }}
                            />
                        )}
                        <Text
                            numberOfLines={1}
                            style={{
                                color: colors.textSecondary,
                                fontSize: 13,
                                flex: 1,
                            }}
                        >
                            {subtitle ?? 'No messages yet'}
                        </Text>
                    </View>
                </View>
            </Pressable>
        </Swipeable>
    );
};

export default ChatListItem;
