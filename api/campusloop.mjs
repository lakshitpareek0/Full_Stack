import { createServer } from 'node:http';
import { createApp } from '../server/dist/app.js';
import { db } from '../server/dist/config/database.js';
import { initSocket } from '../server/dist/socket/socket.js';

if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
  throw new Error('Configure MONGODB_URI and JWT_SECRET in the Vercel project environment.');
}

const app = createApp();
const server = createServer(app);
initSocket(server);
await db.connect();

export default server;
