import { Request, Response } from 'express';
import { ChatService } from './chat.service.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export class ChatController {
  static async getOrCreateConversation(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const { recipientId, listingId } = req.body;

      if (!recipientId) {
        return sendError(res, 'Recipient ID is required', 400);
      }

      const conversation = await ChatService.getOrCreateConversation(userId, recipientId, listingId);
      return sendSuccess(res, conversation, 'Conversation loaded', 200);
    } catch (error: any) {
      if (error.message.includes('not found') || error.message.includes('yourself')) {
        return sendError(res, error.message, 400);
      }
      return sendError(res, error.message, 500);
    }
  }

  static async getUserConversations(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const conversations = await ChatService.getUserConversations(userId);
      return sendSuccess(res, conversations, 'Conversations retrieved successfully');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async getConversationMessages(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const id = req.params.id as string;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 50;

      const messages = await ChatService.getConversationMessages(id, userId, limit);
      return sendSuccess(res, messages, 'Messages retrieved successfully');
    } catch (error: any) {
      if (error.message.includes('Unauthorized')) {
        return sendError(res, error.message, 403);
      }
      if (error.message.includes('not found')) {
        return sendError(res, error.message, 404);
      }
      return sendError(res, error.message, 500);
    }
  }

  static async sendMessage(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const id = req.params.id as string;
      const { content } = req.body;

      if (!content || !content.trim()) {
        return sendError(res, 'Message content cannot be empty', 400);
      }

      const message = await ChatService.sendMessage(id, userId, content.trim());
      return sendSuccess(res, message, 'Message sent successfully', 201);
    } catch (error: any) {
      if (error.message.includes('Unauthorized')) {
        return sendError(res, error.message, 403);
      }
      if (error.message.includes('not found')) {
        return sendError(res, error.message, 404);
      }
      return sendError(res, error.message, 500);
    }
  }

  static async markConversationRead(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const id = req.params.id as string;

      await ChatService.markConversationRead(id, userId);
      return sendSuccess(res, null, 'Conversation marked as read');
    } catch (error: any) {
      if (error.message.includes('Unauthorized')) {
        return sendError(res, error.message, 403);
      }
      return sendError(res, error.message, 500);
    }
  }
}
