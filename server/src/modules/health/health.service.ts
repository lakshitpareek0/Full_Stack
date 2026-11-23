import os from 'os';
import { db } from '../../config/database.js';
import { env } from '../../config/env.js';

export interface HealthStatus {
  status: 'UP' | 'DEGRADED' | 'DOWN';
  timestamp: string;
  uptimeSeconds: number;
  environment: string;
  version: string;
  system: {
    nodeVersion: string;
    platform: string;
    memoryUsageMB: {
      rss: number;
      heapTotal: number;
      heapUsed: number;
    };
    freeMemoryMB: number;
    totalMemoryMB: number;
  };
  database: {
    status: string;
    connected: boolean;
    host?: string;
    name?: string;
  };
}

export class HealthService {
  public static getHealth(): HealthStatus {
    const memory = process.memoryUsage();
    const dbStatus = db.getStatus();

    return {
      status: dbStatus.connected ? 'UP' : 'DEGRADED',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      environment: env.NODE_ENV,
      version: '1.0.0',
      system: {
        nodeVersion: process.version,
        platform: process.platform,
        memoryUsageMB: {
          rss: Math.round(memory.rss / 1024 / 1024),
          heapTotal: Math.round(memory.heapTotal / 1024 / 1024),
          heapUsed: Math.round(memory.heapUsed / 1024 / 1024),
        },
        freeMemoryMB: Math.round(os.freemem() / 1024 / 1024),
        totalMemoryMB: Math.round(os.totalmem() / 1024 / 1024),
      },
      database: {
        status: dbStatus.stateDescription,
        connected: dbStatus.connected,
        host: dbStatus.host,
        name: dbStatus.name,
      },
    };
  }
}
