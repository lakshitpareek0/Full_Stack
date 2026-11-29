import { Types } from 'mongoose';
import { Report, IReport, ReportTargetType, ReportStatus } from './report.model.js';

export class ReportService {
  static async createReport(
    reporterId: string,
    data: {
      targetType: ReportTargetType;
      targetId: string;
      reason: string;
      details?: string;
    },
  ): Promise<IReport> {
    return Report.create({
      reporterId: new Types.ObjectId(reporterId),
      targetType: data.targetType,
      targetId: new Types.ObjectId(data.targetId),
      reason: data.reason,
      details: data.details,
      status: 'PENDING',
    });
  }

  static async getReports(status?: ReportStatus, targetType?: ReportTargetType): Promise<IReport[]> {
    const query: any = {};
    if (status) query.status = status;
    if (targetType) query.targetType = targetType;

    return Report.find(query)
      .populate('reporterId', 'name email role')
      .populate('resolvedBy', 'name email role')
      .sort({ createdAt: -1 });
  }

  static async resolveReport(
    reportId: string,
    adminId: string,
    status: 'RESOLVED' | 'DISMISSED',
    resolutionNotes?: string,
  ): Promise<IReport> {
    const report = await Report.findById(reportId);
    if (!report) {
      throw new Error('Report not found');
    }

    report.status = status;
    report.resolutionNotes = resolutionNotes;
    report.resolvedBy = new Types.ObjectId(adminId);
    report.resolvedAt = new Date();
    await report.save();

    return report;
  }
}
