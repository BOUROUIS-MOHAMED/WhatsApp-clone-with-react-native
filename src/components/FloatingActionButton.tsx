import React from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import { colors, radius, shadowCard } from '../theme';

interface Props {
    icon: React.ReactNode;
    onPress: () => void;
}

const FloatingActionButton: React.FC<Props> = ({ icon, onPress }) => {
    return (
        <Pressable style={styles.container} onPress={onPress}>
            {icon}
        </Pressable>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        right: 24,
        bottom: 24,
        width: 56,
        height: 56,
        borderRadius: radius.full,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        ...shadowCard,
    },
});

export default FloatingActionButton;
