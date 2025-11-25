import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Contact } from '../types';
import Avatar from './Avatar';
import { colors, spacing } from '../theme';

interface Props {
    contact: Contact;
    onPress: () => void;
    onAvatarPress: () => void;
}

const ContactListItem: React.FC<Props> = ({ contact, onPress, onAvatarPress }) => {
    return (
        <Pressable
            onPress={onPress}
            style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: spacing.lg,
                paddingVertical: spacing.md,
            }}
        >
            <Avatar name={contact.displayName} uri={contact.avatarUrl} onPress={onAvatarPress} />
            <View style={{ marginLeft: spacing.md, flex: 1 }}>
                <Text style={{ color: colors.textPrimary, fontSize: 16, fontWeight: '600' }}>
                    {contact.displayName}
                </Text>
                <Text style={{ color: colors.textMuted, fontSize: 13 }}>{contact.phone}</Text>
            </View>
        </Pressable>
    );
};

export default ContactListItem;
