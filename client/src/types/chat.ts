export interface ChatParticipant {
  _id: string;
  name: string;
  email: string;
  role: 'STUDENT' | 'ADMIN';
  avatar?: string;
}

export interface ChatListingSummary {
  _id: string;
  title: string;
  price: number;
  images: string[];
  type: string;
  status: string;
}

export interface Message {
  _id: string;
  conversationId: string;
  senderId: ChatParticipant;
  content: string;
  readBy: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  _id: string;
  participants: ChatParticipant[];
  listingId?: ChatListingSummary;
  lastMessage?: Message;
  lastMessageAt?: string;
  unreadCounts: Record<string, number>;
  createdAt: string;
  updatedAt: string;
}
