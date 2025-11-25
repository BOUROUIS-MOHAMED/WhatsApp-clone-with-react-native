// src/context/AuthContext.tsx
import React, {
    createContext,
    useContext,
    useEffect,
    useState,
    ReactNode,
} from 'react';
import {
    onAuthStateChanged,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut as firebaseSignOut,
    User,
    deleteUser,
} from 'firebase/auth';
import {
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp,
    setDoc,
    updateDoc,
    where,
    limit as qLimit,
} from 'firebase/firestore';
import { auth, db } from '../api/firebase';
import { Chat, UserProfile } from '../types';

interface AuthContextValue {
    user: User | null;
    profile: UserProfile | null;
    loading: boolean;
    signIn: (phone: string, password: string) => Promise<void>;
    signUp: (phone: string, password: string, displayName: string) => Promise<void>;
    signOut: () => Promise<void>;
    deleteMe: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const phoneToEmail = (phone: string) => {
    const normalized = phone.replace(/\s+/g, '');
    return `${normalized}@bourouiswhatsapp.local`;
};

const mapUserDocToProfile = (id: string, data: any): UserProfile => {
    return {
        id,
        phone: data.phone ?? '',
        displayName: data.displayName ?? data.phone ?? 'User',
        avatarUrl: data.avatarUrl ?? '',
        statusMessage: data.statusMessage ?? 'Hey there! I am using BourouisWhatsApp.',
        lastSeen: data.lastSeen?.toDate ? data.lastSeen.toDate() : data.lastSeen ?? null,
        online: data.online ?? false,
        favoriteContactIds: data.favoriteContactIds ?? [],
        favoriteChatIds: data.favoriteChatIds ?? [],
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt ?? null,
        email: data.userEmail ?? null,
    };
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            console.log('[AuthContext] onAuthStateChanged user:', firebaseUser?.uid);
            setUser(firebaseUser || null);

            if (!firebaseUser) {
                setProfile(null);
                setLoading(false);
                return;
            }

            try {
                const userRef = doc(collection(db, 'users'), firebaseUser.uid);
                const snap = await getDoc(userRef);

                if (!snap.exists()) {
                    console.log('[AuthContext] user doc missing, creating one');
                    const email = firebaseUser.email ?? '';
                    const phoneFromEmail = email.includes('@') ? email.split('@')[0] : '';

                    const data = {
                        phone: phoneFromEmail,
                        displayName: (firebaseUser.displayName ?? phoneFromEmail) || 'User',
                        avatarUrl: '',
                        statusMessage: 'Hey there! I am using BourouisWhatsApp.',
                        online: true,
                        favoriteChatIds: [] as string[],
                        favoriteContactIds: [] as string[],
                        createdAt: serverTimestamp(),
                    };

                    await setDoc(userRef, data);
                    setProfile(mapUserDocToProfile(firebaseUser.uid, data));
                } else {
                    const data = snap.data();
                    console.log('[AuthContext] user doc loaded');
                    await updateDoc(userRef, {
                        online: true,
                        lastSeen: serverTimestamp(),
                    });
                    setProfile(mapUserDocToProfile(firebaseUser.uid, data));
                }
            } catch (error) {
                console.warn('AuthContext: error loading profile', error);
                setProfile(null);
            } finally {
                setLoading(false);
            }
        });

        return () => {
            unsubscribe();
        };
    }, []);

    const signUp = async (phone: string, password: string, displayName: string) => {
        const email = phoneToEmail(phone);
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        const userRef = doc(collection(db, 'users'), cred.user.uid);

        await setDoc(userRef, {
            phone,
            displayName,
            avatarUrl: '',
            statusMessage: 'Hey there! I am using BourouisWhatsApp.',
            online: true,
            createdAt: serverTimestamp(),
            favoriteChatIds: [],
            favoriteContactIds: [],
        });
    };

    const signIn = async (phone: string, password: string) => {
        const email = phoneToEmail(phone);
        await signInWithEmailAndPassword(auth, email, password);
    };

    const signOut = async () => {
        if (auth.currentUser) {
            const userRef = doc(collection(db, 'users'), auth.currentUser.uid);
            await updateDoc(userRef, {
                online: false,
                lastSeen: serverTimestamp(),
            });
        }
        await firebaseSignOut(auth);
    };

    // --- Helpers for deletion in chunks ---
    const deleteQueryInChunks = async (qBase: any, chunkSize = 300) => {
        // Repeatedly fetch small chunks and delete them to avoid memory spikes
        while (true) {
            const snap = await getDocs(query(qBase, qLimit(chunkSize)));
            if (snap.empty) break;
            await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
            // loop continues until no docs remain
        }
    };

    const deleteAllMessagesInChat = async (chatId: string) => {
        const msgsCol = collection(db, 'chats', chatId, 'messages');
        await deleteQueryInChunks(query(msgsCol));
    };

    const deleteMyMessagesInChat = async (chatId: string, myId: string) => {
        const msgsCol = collection(db, 'chats', chatId, 'messages');
        // Delete only messages where senderId == myId
        const qMyMsgs = query(msgsCol, where('senderId', '==', myId));
        await deleteQueryInChunks(qMyMsgs);
    };

    const deleteMe = async () => {
        if (!auth.currentUser || !profile) {
            await firebaseSignOut(auth);
            return;
        }

        const myId = auth.currentUser.uid;

        try {
            // 1) Find all chats that include me
            const chatsQ = query(collection(db, 'chats'), where('memberIds', 'array-contains', myId));
            const chatsSnap = await getDocs(chatsQ);

            for (const chatDoc of chatsSnap.docs) {
                const c = chatDoc.data() as any;
                const chatId = chatDoc.id;
                const memberIds: string[] = c.memberIds ?? [];
                const type: string = c.type ?? (memberIds.length <= 2 ? 'direct' : 'group');

                if (type === 'direct' || memberIds.length <= 2) {
                    // Direct chat: delete the entire chat (messages + chat)
                    await deleteAllMessagesInChat(chatId);
                    await deleteDoc(chatDoc.ref);
                } else {
                    // Group chat: delete ONLY my messages and remove me from the group
                    await deleteMyMessagesInChat(chatId, myId);

                    const newMembers = memberIds.filter((id) => id !== myId);
                    const updates: any = { memberIds: newMembers, updatedAt: serverTimestamp() };
                    if (c.adminId === myId) {
                        updates.adminId = newMembers[0] ?? null;
                    }
                    await updateDoc(chatDoc.ref, updates);
                }
            }


            const contactsCol = collection(db, 'users', myId, 'contacts');
            await deleteQueryInChunks(query(contactsCol));

            // 3) Delete my user document
            const userRef = doc(collection(db, 'users'), myId);
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
                await deleteDoc(userRef);
            }

            // 4) Delete auth user (requires recent login; if it fails, sign out and let UI prompt re-login)
            try {
                if (auth.currentUser) {
                    await deleteUser(auth.currentUser);
                }
            } catch (e: any) {
                console.warn('Delete auth user failed (likely requires recent login):', e?.code || e);
                // Fallback: sign out
                await firebaseSignOut(auth);
            }
        } catch (e) {
            console.warn('deleteMe error:', e);
        } finally {
            // Ensure local sign out
            try {
                await firebaseSignOut(auth);
            } catch {}
            setProfile(null);
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                profile,
                loading,
                signIn,
                signUp,
                signOut,
                deleteMe,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
    return ctx;
};
