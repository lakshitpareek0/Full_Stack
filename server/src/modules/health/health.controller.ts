import { Request, Response, NextFunction } from 'express';
import { HealthService } from './health.service.js';
import { sendSuccess } from '../../utils/apiResponse.js';

export class HealthController {
  public static checkHealth(_req: Request, res: Response, next: NextFunction): void {
    try {
      const health = HealthService.getHealth();
      const statusCode = health.status === 'UP' ? 200 : 200; // Return 200 so monitoring tools can inspect payload
      sendSuccess(res, health, 'CampusLoop API health check passed', statusCode);
    } catch (error) {
      next(error);
    }
  }

  public static ping(_req: Request, res: Response): void {
    sendSuccess(res, { ping: 'pong', timestamp: new Date().toISOString() }, 'Pong');
  }
}
