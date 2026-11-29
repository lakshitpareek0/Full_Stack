import { Request, Response } from 'express';
import { ReportService } from './report.service.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export class ReportController {
  static async submitReport(req: Request, res: Response) {
    try {
      const reporterId = (req as any).user.id;
      const { targetType, targetId, reason, details } = req.body;

      if (!targetType || !['LISTING', 'USER', 'CLAIM'].includes(targetType)) {
        return sendError(res, 'Valid targetType (LISTING, USER, CLAIM) is required', 400);
      }
      if (!targetId) {
        return sendError(res, 'Target ID is required', 400);
      }
      if (!reason || reason.trim().length < 3) {
        return sendError(res, 'Reason must be at least 3 characters', 400);
      }

      const report = await ReportService.createReport(reporterId, {
        targetType,
        targetId,
        reason: reason.trim(),
        details,
      });

      return sendSuccess(res, report, 'Report submitted successfully. Administrators will review it.', 201);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async getReports(req: Request, res: Response) {
    try {
      const { status, targetType } = req.query;
      const reports = await ReportService.getReports(status as any, targetType as any);
      return sendSuccess(res, reports, 'Reports retrieved successfully');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async resolveReport(req: Request, res: Response) {
    try {
      const adminId = (req as any).user.id;
      const { id } = req.params;
      const { status, resolutionNotes } = req.body;

      if (!['RESOLVED', 'DISMISSED'].includes(status)) {
        return sendError(res, 'Status must be RESOLVED or DISMISSED', 400);
      }

      const report = await ReportService.resolveReport(id as string, adminId, status, resolutionNotes);
      return sendSuccess(res, report, `Report marked as ${status}`);
    } catch (error: any) {
      if (error.message.includes('not found')) {
        return sendError(res, error.message, 404);
      }
      return sendError(res, error.message, 500);
    }
  }
}
