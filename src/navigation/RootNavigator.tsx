import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/auth/LoginScreen';
import SignupScreen from '../screens/auth/SignupScreen';
import HomeScreen from '../screens/main/HomeScreen';
import ContactsScreen from '../screens/main/ContactsScreen';
import ChatsScreen from '../screens/main/ChatsScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import ChatScreen from '../screens/chat/ChatScreen';
import NewChatScreen from '../screens/chat/NewChatScreen';
import ContactDetailsScreen from '../screens/chat/ContactDetailsScreen';
import GroupSettingsScreen from '../screens/chat/GroupSettingsScreen';
import { colors } from '../theme';
import { Ionicons } from '@expo/vector-icons';

const RootStack = createNativeStackNavigator();
const AuthStack = createNativeStackNavigator();
const AppStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const navigationTheme = {
    ...DefaultTheme,
    colors: {
        ...DefaultTheme.colors,
        background: colors.background,
        card: colors.backgroundElevated,
        text: colors.textPrimary,
        border: colors.border,
        primary: colors.primary,
    },
};

const AuthNavigator = () => (
    <AuthStack.Navigator id={undefined}
        screenOptions={{
            headerShown: false,
        }}
    >
        <AuthStack.Screen name="Login" component={LoginScreen} />
        <AuthStack.Screen name="Signup" component={SignupScreen} />
    </AuthStack.Navigator>
);

const MainTabs = () => (
    <Tab.Navigator id={undefined}
        screenOptions={({ route }) => ({
            headerShown: false,
            tabBarStyle: {
                backgroundColor: colors.backgroundElevated,
                borderTopColor: colors.border,
            },
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.textMuted,
            tabBarIcon: ({ color, size }) => {
                let icon = 'home-outline';

                if (route.name === 'HomeTab') icon = 'home-outline';
                if (route.name === 'ContactsTab') icon = 'people-outline';
                if (route.name === 'ChatsTab') icon = 'chatbubble-ellipses-outline';
                if (route.name === 'ProfileTab') icon = 'person-outline';

                return <Ionicons name={icon as any} size={size} color={color} />;
            },
            tabBarLabelStyle: {
                fontSize: 12,
            },
        })}
    >
        <Tab.Screen name="HomeTab" component={HomeScreen} options={{ title: 'Home' }} />
        <Tab.Screen name="ContactsTab" component={ContactsScreen} options={{ title: 'Contacts' }} />
        <Tab.Screen name="ChatsTab" component={ChatsScreen} options={{ title: 'Chats' }} />
        <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
);

const AppNavigator = () => (
    <AppStack.Navigator id={undefined}
        screenOptions={{
            headerShown: false,
        }}
    >
        <AppStack.Screen name="MainTabs" component={MainTabs} />
        <AppStack.Screen name="Chat" component={ChatScreen} />
        <AppStack.Screen name="NewChat" component={NewChatScreen} />
        <AppStack.Screen name="ContactDetails" component={ContactDetailsScreen} />
        <AppStack.Screen name="GroupSettings" component={GroupSettingsScreen} />
    </AppStack.Navigator>
);

export const RootNavigator = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <View
                style={{
                    flex: 1,
                    backgroundColor: colors.background,
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        //@ts-ignore
        <NavigationContainer theme={navigationTheme}>
            <RootStack.Navigator id={undefined} screenOptions={{ headerShown: false }}>
                {user ? (
                    <RootStack.Screen name="App" component={AppNavigator} />
                ) : (
                    <RootStack.Screen name="Auth" component={AuthNavigator} />
                )}
            </RootStack.Navigator>
        </NavigationContainer>
    );
};
