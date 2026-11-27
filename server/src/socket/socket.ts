import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../modules/users/user.model.js';

let ioInstance: Server | null = null;

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userRole?: string;
}

export const initSocket = (httpServer: HttpServer): Server => {
  const allowedOrigins = [
    env.CLIENT_URL,
    'http://localhost:5173',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
  ];

  ioInstance = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(null, true); // Permissive for preview/tunnel environments
        }
      },
      credentials: true,
    },
    pingTimeout: 30000,
    pingInterval: 10000,
  });

  // Authentication middleware for Socket.io
  ioInstance.use(async (socket: AuthenticatedSocket, next) => {
    try {
      // Look for token in auth payload, query, or cookie
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.query?.token ||
        (socket.handshake.headers.cookie
          ? socket.handshake.headers.cookie
              .split(';')
              .find((c) => c.trim().startsWith('token='))
              ?.split('=')[1]
          : null);

      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      const decoded = jwt.verify(token as string, env.JWT_SECRET) as {
        id: string;
        role: string;
      };

      const user = await User.findById(decoded.id);
      if (!user || user.status === 'SUSPENDED') {
        return next(new Error('Authentication error: User inactive or suspended'));
      }

      socket.userId = user._id.toString();
      socket.userRole = user.role;
      next();
    } catch (err: any) {
      next(new Error(`Authentication error: ${err.message}`));
    }
  });

  ioInstance.on('connection', (socket: AuthenticatedSocket) => {
    const userId = socket.userId;
    if (userId) {
      // Automatically join user-specific notification room
      socket.join(`user_${userId}`);
    }

    // Join a specific conversation room
    socket.on('join_conversation', (conversationId: string) => {
      socket.join(`conversation_${conversationId}`);
    });

    // Leave conversation room
    socket.on('leave_conversation', (conversationId: string) => {
      socket.leave(`conversation_${conversationId}`);
    });

    // Typing indicators
    socket.on('typing_start', ({ conversationId, userName }: { conversationId: string; userName: string }) => {
      socket.to(`conversation_${conversationId}`).emit('user_typing', {
        conversationId,
        userName,
        isTyping: true,
      });
    });

    socket.on('typing_stop', ({ conversationId }: { conversationId: string }) => {
      socket.to(`conversation_${conversationId}`).emit('user_typing', {
        conversationId,
        isTyping: false,
      });
    });

    socket.on('disconnect', () => {
      // Cleanup on disconnect
    });
  });

  return ioInstance;
};

export const getIO = (): Server | null => {
  return ioInstance;
};
