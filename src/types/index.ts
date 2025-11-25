export type ChatType = 'direct' | 'group';
export type MessageType = 'text' | 'image' | 'file' | 'video' | 'audio' | 'link';

export interface UserProfile {
    id: string; // Firebase uid
    phone: string;
    displayName: string;
    email: string;
    avatarUrl?: string;
    statusMessage?: string;
    lastSeen?: Date | null;
    online?: boolean;
    favoriteContactIds?: string[];
    favoriteChatIds?: string[];
    createdAt?: Date | null;
}

export interface Contact {
    id: string; // contact doc id (same as contactUserId)
    contactUserId: string;
    displayName: string;
    email: string;
    phone: string;
    avatarUrl?: string;
    lastSeen?: Date | null;
    isFavorite?: boolean;
    createdAt?: Date | null;
}

export interface Chat {
    id: string;
    type: ChatType;
    title?: string;
    avatarUrl?: string;
    memberIds: string[];
    adminId?: string;
    lastMessageText?: string;
    lastMessageSenderId?: string;
    lastMessageAt?: Date | null;
    createdById?: string;
    createdAt?: Date | null;
    updatedAt?: Date | null;
}

export interface Message {
    id: string;
    chatId: string;
    senderId: string;
    type: MessageType;
    text?: string;
    mediaUrl?: string;
    mediaType?: 'image' | 'video' | 'file' | 'audio';
    fileName?: string;
    fileSize?: number;
    createdAt?: Date | null;
}

export interface Call {
    id: string;
    participants: string[]; // [from, to]
    fromUserId: string;
    toUserId: string;
    type: 'audio' | 'video';
    status: 'ongoing' | 'ended' | 'missed';
    startedAt?: Date | null;
    endedAt?: Date | null;
}
