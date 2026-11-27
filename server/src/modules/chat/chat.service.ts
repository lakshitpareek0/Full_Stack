import { Types } from 'mongoose';
import { Conversation, IConversation } from './conversation.model.js';
import { Message, IMessage } from './message.model.js';
import { User } from '../users/user.model.js';
import { getIO } from '../../socket/socket.js';
import { NotificationService } from '../notifications/notification.service.js';

export class ChatService {
  static async getOrCreateConversation(
    userId: string,
    recipientId: string,
    listingId?: string,
  ): Promise<IConversation> {
    if (userId === recipientId) {
      throw new Error('Cannot start a conversation with yourself');
    }

    const recipient = await User.findById(recipientId);
    if (!recipient) {
      throw new Error('Recipient user not found');
    }

    const uId = new Types.ObjectId(userId);
    const rId = new Types.ObjectId(recipientId);

    // Look for existing conversation with these participants
    const query: any = {
      participants: { $all: [uId, rId], $size: 2 },
    };
    if (listingId) {
      query.listingId = new Types.ObjectId(listingId);
    }

    let conversation = await Conversation.findOne(query)
      .populate('participants', 'name email role avatar')
      .populate('listingId', 'title price images type status')
      .populate('lastMessage');

    if (!conversation) {
      const initialUnread = new Map<string, number>();
      initialUnread.set(userId, 0);
      initialUnread.set(recipientId, 0);

      conversation = await Conversation.create({
        participants: [uId, rId],
        listingId: listingId ? new Types.ObjectId(listingId) : null,
        unreadCounts: initialUnread,
      });

      conversation = await Conversation.findById(conversation._id)
        .populate('participants', 'name email role avatar')
        .populate('listingId', 'title price images type status');
    }

    return conversation!;
  }

  static async getUserConversations(userId: string): Promise<IConversation[]> {
    const uId = new Types.ObjectId(userId);
    return Conversation.find({ participants: uId })
      .populate('participants', 'name email role avatar')
      .populate('listingId', 'title price images type status')
      .populate('lastMessage')
      .sort({ lastMessageAt: -1 });
  }

  static async getConversationMessages(
    conversationId: string,
    userId: string,
    limit: number = 50,
  ): Promise<IMessage[]> {
    const conv = await Conversation.findById(conversationId);
    if (!conv) {
      throw new Error('Conversation not found');
    }

    const isParticipant = conv.participants.some((p) => p.toString() === userId);
    if (!isParticipant) {
      throw new Error('Unauthorized to view this conversation');
    }

    return Message.find({ conversationId: new Types.ObjectId(conversationId) })
      .populate('senderId', 'name email avatar')
      .sort({ createdAt: 1 })
      .limit(limit);
  }

  static async sendMessage(
    conversationId: string,
    senderId: string,
    content: string,
  ): Promise<IMessage> {
    const conv = await Conversation.findById(conversationId);
    if (!conv) {
      throw new Error('Conversation not found');
    }

    const isParticipant = conv.participants.some((p) => p.toString() === senderId);
    if (!isParticipant) {
      throw new Error('Unauthorized to send messages in this conversation');
    }

    const message = await Message.create({
      conversationId: new Types.ObjectId(conversationId),
      senderId: new Types.ObjectId(senderId),
      content,
      readBy: [new Types.ObjectId(senderId)],
    });

    const populatedMessage = await Message.findById(message._id).populate(
      'senderId',
      'name email avatar',
    );

    // Update conversation metadata and unread counts
    const unread = conv.unreadCounts || new Map<string, number>();
    for (const p of conv.participants) {
      const pStr = p.toString();
      if (pStr !== senderId) {
        const currentCount = unread.get(pStr) || 0;
        unread.set(pStr, currentCount + 1);
      }
    }

    conv.lastMessage = message._id as Types.ObjectId;
    conv.lastMessageAt = new Date();
    conv.unreadCounts = unread;
    await conv.save();

    // Broadcast through socket.io if available
    try {
      const io = getIO();
      if (io) {
        io.to(`conversation_${conversationId}`).emit('receive_message', populatedMessage);
        
        // Notify recipients in their personal rooms
        for (const p of conv.participants) {
          const pStr = p.toString();
          if (pStr !== senderId) {
            io.to(`user_${pStr}`).emit('new_message_notification', {
              conversationId,
              message: populatedMessage,
            });
          }
        }
      }
    } catch {
      // Socket might not be initialized in non-server contexts (e.g. unit tests)
    }

    return populatedMessage!;
  }

  static async markConversationRead(conversationId: string, userId: string): Promise<void> {
    const conv = await Conversation.findById(conversationId);
    if (!conv) {
      throw new Error('Conversation not found');
    }

    const isParticipant = conv.participants.some((p) => p.toString() === userId);
    if (!isParticipant) {
      throw new Error('Unauthorized');
    }

    if (conv.unreadCounts) {
      conv.unreadCounts.set(userId, 0);
      await conv.save();
    }

    const uId = new Types.ObjectId(userId);
    await Message.updateMany(
      {
        conversationId: new Types.ObjectId(conversationId),
        readBy: { $ne: uId },
      },
      {
        $addToSet: { readBy: uId },
      },
    );

    try {
      const io = getIO();
      if (io) {
        io.to(`conversation_${conversationId}`).emit('conversation_read', {
          conversationId,
          userId,
        });
      }
    } catch {
      // Ignored if socket offline
    }
  }
}
