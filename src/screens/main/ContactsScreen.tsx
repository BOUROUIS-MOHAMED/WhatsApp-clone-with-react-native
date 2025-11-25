// src/screens/main/ContactsScreen.tsx
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    Pressable,
    Text,
    TextInput,
    View,
    FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    collection,
    deleteDoc,
    doc,
    getDocs,
    query,
    serverTimestamp,
    setDoc,
    where,
} from 'firebase/firestore';
import { db } from '../../api/firebase';
import { useAuth } from '../../context/AuthContext';
import { Contact } from '../../types';
import { colors, radius, spacing, typography } from '../../theme';
import ContactListItem from '../../components/ContactListItem';
import FloatingActionButton from '../../components/FloatingActionButton';
import { Ionicons } from '@expo/vector-icons';
import Avatar from '../../components/Avatar';
import { useNavigation } from '@react-navigation/native';

const ContactsScreen: React.FC = () => {
    const { profile } = useAuth();
    const navigation: any = useNavigation();
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [search, setSearch] = useState('');
    const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
    const [addModalVisible, setAddModalVisible] = useState(false);
    const [newPhone, setNewPhone] = useState('');
    const [newName, setNewName] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!profile) return;

        const loadContacts = async () => {
            const col = collection(db, 'users', profile.id, 'contacts');
            const snap = await getDocs(col);
            const list: Contact[] = snap.docs.map((d) => {
                const c = d.data() as any;
                return {
                    id: d.id,
                    contactUserId: c.contactUserId,
                    displayName: c.displayName,
                    phone: c.phone,
                    avatarUrl: c.avatarUrl,
                    isFavorite: c.isFavorite ?? false,
                    createdAt: c.createdAt?.toDate ? c.createdAt.toDate() : null,
                };
            });
            setContacts(list);
        };

        loadContacts();
    }, [profile?.id]);

    const filtered = contacts.filter((c) =>
        c.displayName.toLowerCase().includes(search.toLowerCase())
    );

    const handleAddContact = async () => {
        if (!profile) {
            Alert.alert('Please wait', 'Profile is still loading. Try again in a moment.');
            return;
        }

        if (!newPhone.trim()) {
            Alert.alert('Missing phone', 'Enter a phone number.');
            return;
        }

        setLoading(true);
        try {
            const phone = newPhone.trim();
            const usersQ = query(collection(db, 'users'), where('phone', '==', phone));
            const snap = await getDocs(usersQ);
            if (snap.empty) {
                Alert.alert('Not found', 'No user found with this phone number.');
                setLoading(false);
                return;
            }
            const userDoc = snap.docs[0];
            const userData = userDoc.data() as any;
            const displayName = newName.trim() || userData.displayName || phone;

            const contactRef = doc(db, 'users', profile.id, 'contacts', userDoc.id);
            await setDoc(contactRef, {
                contactUserId: userDoc.id,
                displayName,
                phone,
                avatarUrl: userData.avatarUrl ?? '',
                isFavorite: false,
                createdAt: serverTimestamp(),
            });

            setNewPhone('');
            setNewName('');
            setAddModalVisible(false);

            const c: Contact = {
                id: userDoc.id,
                contactUserId: userDoc.id,
                displayName,
                phone,
                avatarUrl: userData.avatarUrl ?? '',
                isFavorite: false,
                createdAt: new Date(),
            };
            setContacts((prev) => [...prev, c]);
        } catch (e: any) {
            Alert.alert('Error', e.message ?? 'Could not add contact');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteContact = async (contact: Contact) => {
        if (!profile) return;
        Alert.alert(
            'Delete contact',
            'If you delete this contact, personal chat history will also be deleted. Continue?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        const contactRef = doc(
                            db,
                            'users',
                            profile.id,
                            'contacts',
                            contact.id
                        );
                        await deleteDoc(contactRef);

                        setContacts((prev) => prev.filter((c) => c.id !== contact.id));
                        setSelectedContact(null);
                    },
                },
            ]
        );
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
                        marginBottom: spacing.sm,
                    }}
                >
                    Contacts
                </Text>
                <Text
                    style={{
                        color: colors.textSecondary,
                        marginBottom: spacing.md,
                    }}
                >
                    All your saved contacts.
                </Text>

                <View
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: colors.backgroundElevated,
                        borderRadius: radius.lg,
                        paddingHorizontal: spacing.md,
                    }}
                >
                    <Ionicons
                        name="search-outline"
                        size={18}
                        color={colors.textMuted}
                        style={{ marginRight: spacing.sm }}
                    />
                    <TextInput
                        placeholder="Search contacts..."
                        placeholderTextColor={colors.textMuted}
                        style={{
                            flex: 1,
                            paddingVertical: spacing.sm,
                            color: colors.textPrimary,
                        }}
                        value={search}
                        onChangeText={setSearch}
                    />
                </View>
            </View>

            <FlatList
                data={filtered}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <ContactListItem
                        contact={item}
                        onPress={() =>
                            navigation.navigate('Chat', {
                                chatId: null,
                                contactUserId: item.contactUserId,
                            })
                        }
                        onAvatarPress={() => setSelectedContact(item)}
                    />
                )}
                ListEmptyComponent={
                    <Text
                        style={{
                            color: colors.textMuted,
                            textAlign: 'center',
                            marginTop: spacing.xl,
                        }}
                    >
                        No contacts yet. Use the + button to add one.
                    </Text>
                }
                contentContainerStyle={{ paddingBottom: spacing.xl * 3 }}
            />

            {/* Avatar quick popup */}
            <Modal visible={!!selectedContact} transparent animationType="fade">
                <Pressable
                    style={{
                        flex: 1,
                        backgroundColor: '#00000088',
                        justifyContent: 'center',
                        alignItems: 'center',
                    }}
                    onPress={() => setSelectedContact(null)}
                >
                    {selectedContact && (
                        <View
                            style={{
                                width: '80%',
                                backgroundColor: colors.backgroundElevated,
                                borderRadius: radius.lg,
                                padding: spacing.lg,
                            }}
                        >
                            <View
                                style={{
                                    alignItems: 'center',
                                    marginBottom: spacing.lg,
                                }}
                            >
                                <Avatar
                                    name={selectedContact.displayName}
                                    uri={selectedContact.avatarUrl}
                                    size={64}
                                />
                                <Text
                                    style={{
                                        color: colors.textPrimary,
                                        fontSize: 18,
                                        fontWeight: '600',
                                        marginTop: spacing.sm,
                                    }}
                                >
                                    {selectedContact.displayName}
                                </Text>
                                <Text style={{ color: colors.textMuted, marginTop: 4 }}>
                                    {selectedContact.phone}
                                </Text>
                            </View>

                            <View
                                style={{
                                    flexDirection: 'row',
                                    justifyContent: 'space-around',
                                }}
                            >
                                <Pressable
                                    onPress={() => {
                                        setSelectedContact(null);
                                        navigation.navigate('Chat', {
                                            chatId: null,
                                            contactUserId: selectedContact.contactUserId,
                                        });
                                    }}
                                >
                                    <Ionicons
                                        name="chatbubble-ellipses-outline"
                                        size={24}
                                        color={colors.primary}
                                    />
                                </Pressable>
                                <Pressable
                                    onPress={() => {
                                        setSelectedContact(null);
                                        Alert.alert(
                                            'Call',
                                            'Call UI is not fully implemented yet (no VoIP).'
                                        );
                                    }}
                                >
                                    <Ionicons
                                        name="call-outline"
                                        size={24}
                                        color={colors.accent}
                                    />
                                </Pressable>
                                <Pressable
                                    onPress={() => {
                                        setSelectedContact(null);
                                        navigation.navigate('ContactDetails', {
                                            contactUserId: selectedContact.contactUserId,
                                        });
                                    }}
                                >
                                    <Ionicons
                                        name="information-circle-outline"
                                        size={24}
                                        color={colors.primary}
                                    />
                                </Pressable>
                                <Pressable onPress={() => handleDeleteContact(selectedContact)}>
                                    <Ionicons
                                        name="trash-outline"
                                        size={24}
                                        color={colors.danger}
                                    />
                                </Pressable>
                            </View>
                        </View>
                    )}
                </Pressable>
            </Modal>

            {/* Add contact modal */}
            <Modal visible={addModalVisible} transparent animationType="slide">
                <View
                    style={{
                        flex: 1,
                        backgroundColor: '#00000088',
                        justifyContent: 'flex-end',
                    }}
                >
                    <View
                        style={{
                            backgroundColor: colors.backgroundElevated,
                            borderTopLeftRadius: radius.xl,
                            borderTopRightRadius: radius.xl,
                            padding: spacing.lg,
                        }}
                    >
                        <Text
                            style={{
                                color: colors.textPrimary,
                                fontSize: 16,
                                fontWeight: '600',
                                marginBottom: spacing.md,
                            }}
                        >
                            Add contact
                        </Text>

                        <TextInput
                            placeholder="Phone number"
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
                            value={newPhone}
                            onChangeText={setNewPhone}
                        />

                        <TextInput
                            placeholder="Contact name (optional)"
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
                            value={newName}
                            onChangeText={setNewName}
                        />

                        <View
                            style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                marginTop: spacing.lg,
                            }}
                        >
                            <Pressable
                                onPress={() => setAddModalVisible(false)}
                                style={{
                                    flex: 1,
                                    marginRight: spacing.sm,
                                    borderRadius: radius.md,
                                    borderWidth: 1,
                                    borderColor: colors.border,
                                    paddingVertical: spacing.md,
                                    alignItems: 'center',
                                }}
                            >
                                <Text style={{ color: colors.textSecondary }}>Cancel</Text>
                            </Pressable>

                            <Pressable
                                onPress={handleAddContact}
                                disabled={loading}
                                style={{
                                    flex: 1,
                                    marginLeft: spacing.sm,
                                    borderRadius: radius.md,
                                    backgroundColor: colors.primary,
                                    paddingVertical: spacing.md,
                                    alignItems: 'center',
                                    opacity: loading ? 0.7 : 1,
                                }}
                            >
                                <Text
                                    style={{
                                        color: colors.textPrimary,
                                        fontWeight: '600',
                                    }}
                                >
                                    {loading ? 'Adding...' : 'Add'}
                                </Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </Modal>

            <FloatingActionButton
                icon={
                    <Ionicons
                        name="person-add-outline"
                        size={28}
                        color={colors.textPrimary}
                    />
                }
                onPress={() => setAddModalVisible(true)}
            />
        </SafeAreaView>
    );
};

export default ContactsScreen;
