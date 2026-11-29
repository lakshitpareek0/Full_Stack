import { Request, Response } from 'express';
import { AdminAnalyticsService } from './admin.analytics.service.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export class AdminAnalyticsController {
  static async getSummary(req: Request, res: Response) {
    try {
      const forceFresh = req.query.fresh === 'true';
      const summary = await AdminAnalyticsService.getAnalytics(forceFresh);
      return sendSuccess(res, summary, 'Admin analytics summary retrieved successfully');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}
