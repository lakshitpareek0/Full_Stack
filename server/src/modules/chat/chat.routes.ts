import { Router } from 'express';
import { ChatController } from './chat.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.post('/conversations', ChatController.getOrCreateConversation);
router.get('/conversations', ChatController.getUserConversations);
router.get('/conversations/:id/messages', ChatController.getConversationMessages);
router.post('/conversations/:id/messages', ChatController.sendMessage);
router.patch('/conversations/:id/read', ChatController.markConversationRead);

export default router;
