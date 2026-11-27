import http from 'http';
import { createApp } from './app.js';
import { db } from './config/database.js';
import { env } from './config/env.js';
import { initSocket } from './socket/socket.js';

const app = createApp();
const httpServer = http.createServer(app);
initSocket(httpServer);

const startServer = async () => {
  try {
    const server = httpServer.listen(env.PORT, () => {
      console.log(`=========================================`);
      console.log(`🚀 CampusLoop API Server running`);
      console.log(`📡 Environment: ${env.NODE_ENV}`);
      console.log(`🌐 Port: ${env.PORT}`);
      console.log(`🔗 Health: http://localhost:${env.PORT}${env.API_PREFIX}/health`);
      console.log(`=========================================`);
    });

    // Connect to MongoDB in background so server responds to health checks immediately
    db.connect().catch((error) => {
      console.warn(`[Database] MongoDB initial connection warning: ${(error as Error).message}`);
    });

    // Graceful shutdown handling
    const shutdown = async (signal: string) => {
      console.log(`\nReceived ${signal}. Gracefully shutting down...`);
      server.close(async () => {
        await db.disconnect();
        console.log('Server process terminated.');
        process.exit(0);
      });

      // Force shutdown after timeout
      setTimeout(() => {
        console.error('Could not close connections in time, forcefully shutting down');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Fatal startup error:', error);
    process.exit(1);
  }
};

startServer();
