import { apiClient } from './api';
import { Conversation, Message } from '../types/chat';

export const chatApi = {
  getConversations: async (): Promise<Conversation[]> => {
    const response = await apiClient.get<{ success: boolean; data: Conversation[] }>('/chat/conversations');
    return response.data.data;
  },

  getOrCreateConversation: async (recipientId: string, listingId?: string): Promise<Conversation> => {
    const response = await apiClient.post<{ success: boolean; data: Conversation }>('/chat/conversations', {
      recipientId,
      listingId,
    });
    return response.data.data;
  },

  getMessages: async (conversationId: string, limit: number = 50): Promise<Message[]> => {
    const response = await apiClient.get<{ success: boolean; data: Message[] }>(
      `/chat/conversations/${conversationId}/messages?limit=${limit}`,
    );
    return response.data.data;
  },

  sendMessage: async (conversationId: string, content: string): Promise<Message> => {
    const response = await apiClient.post<{ success: boolean; data: Message }>(
      `/chat/conversations/${conversationId}/messages`,
      { content },
    );
    return response.data.data;
  },

  markAsRead: async (conversationId: string): Promise<void> => {
    await apiClient.patch(`/chat/conversations/${conversationId}/read`);
  },
};
