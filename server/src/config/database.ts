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
          this.isConnecting = false;
          if (env.NODE_ENV === 'production') {
            throw error;
          }
          console.warn('[Database] Continuing in offline mode. MongoDB is not reachable yet.');
          return null;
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
