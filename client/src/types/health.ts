export interface HealthData {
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
  cache?: {
    connected: boolean;
    hits: number;
    misses: number;
    hitRatio: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}
