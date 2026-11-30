import mongoose from 'mongoose';
import { env } from './env.js';

interface DatabaseConnectionOptions {
  uri?: string;
  maxRetries?: number;
  retryIntervalMs?: number;
}

class Database {
  private static instance: Database;
  private isConnecting = false;

  private constructor() {}

  public static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }

  public async connect(options?: DatabaseConnectionOptions): Promise<typeof mongoose | null> {
    const mongoUri = options?.uri || env.MONGODB_URI;
    const maxRetries = options?.maxRetries ?? (env.NODE_ENV === 'test' ? 1 : 3);
    const retryInterval = options?.retryIntervalMs ?? 2000;

    if (mongoose.connection.readyState === 1) {
      return mongoose;
    }

    if (this.isConnecting) {
      return null;
    }

    this.isConnecting = true;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const connection = await mongoose.connect(mongoUri, {
          serverSelectionTimeoutMS: 4000,
          connectTimeoutMS: 5000,
        });
        this.isConnecting = false;
        console.log(`[Database] Successfully connected to MongoDB at ${mongoUri.replace(/:[^:@]+@/, ':***@')}`);
        return connection;
      } catch (error) {
        console.warn(`[Database] Connection attempt ${attempt}/${maxRetries} failed: ${(error as Error).message}`);
        if (attempt === maxRetries) {
          if (env.NODE_ENV === 'production') {
            this.isConnecting = false;
            throw error;
          }
          console.warn('[Database] External MongoDB unreachable. Launching built-in local MongoMemoryServer...');
          try {
            const { MongoMemoryServer } = await import('mongodb-memory-server');
            const memoryServer = await MongoMemoryServer.create({
              instance: { dbName: 'campusloop' },
            });
            const memUri = memoryServer.getUri();
            const memConnection = await mongoose.connect(memUri);
            this.isConnecting = false;
            console.log(`[Database] ✅ Connected to built-in MongoDB at ${memUri}`);

            const { seedDemoInternal } = await import('../scripts/seedDemoInternal.js');
            await seedDemoInternal();

            return memConnection;
          } catch (memErr) {
            console.warn('[Database] Built-in MongoMemoryServer fallback failed:', (memErr as Error).message);
            this.isConnecting = false;
            return null;
          }
        }
        await new Promise((resolve) => setTimeout(resolve, retryInterval));
      }
    }

    this.isConnecting = false;
    return null;
  }

  public async disconnect(): Promise<void> {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log('[Database] Disconnected from MongoDB');
    }
  }

  public getStatus(): {
    connected: boolean;
    readyState: number;
    stateDescription: string;
    host?: string;
    name?: string;
  } {
    const stateMap: Record<number, string> = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    };

    const readyState = mongoose.connection.readyState;
    return {
      connected: readyState === 1,
      readyState,
      stateDescription: stateMap[readyState] || 'unknown',
      host: mongoose.connection.host || undefined,
      name: mongoose.connection.name || undefined,
    };
  }
}

export const db = Database.getInstance();
