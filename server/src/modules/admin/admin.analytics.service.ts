import { User } from '../users/user.model.js';
import { Listing } from '../listings/listing.model.js';
import { Claim } from '../claims/claim.model.js';
import { Report } from '../reports/report.model.js';
import { cacheService } from '../../config/redis.js';

export interface AdminAnalyticsSummary {
  users: {
    total: number;
    active: number;
    suspended: number;
    students: number;
    admins: number;
  };
  listings: {
    total: number;
    active: number;
    reserved: number;
    completed: number;
    byType: {
      sell: number;
      lost: number;
      found: number;
      free: number;
    };
  };
  claims: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };
  reports: {
    total: number;
    pending: number;
    resolved: number;
    dismissed: number;
  };
  recentActivityTimeline: { date: string; listings: number; claims: number }[];
}

export class AdminAnalyticsService {
  static async getAnalytics(forceFresh: boolean = false): Promise<AdminAnalyticsSummary> {
    const cacheKey = 'admin:analytics:summary';
    if (!forceFresh) {
      const cached = await cacheService.get<AdminAnalyticsSummary>(cacheKey);
      if (cached) return cached;
    }

    const [
      totalUsers,
      activeUsers,
      suspendedUsers,
      studentUsers,
      adminUsers,
      totalListings,
      activeListings,
      reservedListings,
      completedListings,
      sellListings,
      lostListings,
      foundListings,
      freeListings,
      totalClaims,
      pendingClaims,
      approvedClaims,
      rejectedClaims,
      totalReports,
      pendingReports,
      resolvedReports,
      dismissedReports,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ status: 'ACTIVE' }),
      User.countDocuments({ status: 'SUSPENDED' }),
      User.countDocuments({ role: 'STUDENT' }),
      User.countDocuments({ role: 'ADMIN' }),
      Listing.countDocuments(),
      Listing.countDocuments({ status: 'ACTIVE' }),
      Listing.countDocuments({ status: 'RESERVED' }),
      Listing.countDocuments({ status: 'COMPLETED' }),
      Listing.countDocuments({ type: 'SELL' }),
      Listing.countDocuments({ type: 'LOST' }),
      Listing.countDocuments({ type: 'FOUND' }),
      Listing.countDocuments({ type: 'FREE' }),
      Claim.countDocuments(),
      Claim.countDocuments({ status: 'PENDING' }),
      Claim.countDocuments({ status: 'APPROVED' }),
      Claim.countDocuments({ status: 'REJECTED' }),
      Report.countDocuments(),
      Report.countDocuments({ status: 'PENDING' }),
      Report.countDocuments({ status: 'RESOLVED' }),
      Report.countDocuments({ status: 'DISMISSED' }),
    ]);

    // Construct 7-day activity timeline
    const timeline: { date: string; listings: number; claims: number }[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const nextDay = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
      const dateStr = day.toLocaleDateString([], { month: 'short', day: 'numeric' });

      const [dayListings, dayClaims] = await Promise.all([
        Listing.countDocuments({ createdAt: { $gte: day, $lt: nextDay } }),
        Claim.countDocuments({ createdAt: { $gte: day, $lt: nextDay } }),
      ]);

      timeline.push({
        date: dateStr,
        listings: dayListings,
        claims: dayClaims,
      });
    }

    const result: AdminAnalyticsSummary = {
      users: {
        total: totalUsers,
        active: activeUsers,
        suspended: suspendedUsers,
        students: studentUsers,
        admins: adminUsers,
      },
      listings: {
        total: totalListings,
        active: activeListings,
        reserved: reservedListings,
        completed: completedListings,
        byType: {
          sell: sellListings,
          lost: lostListings,
          found: foundListings,
          free: freeListings,
        },
      },
      claims: {
        total: totalClaims,
        pending: pendingClaims,
        approved: approvedClaims,
        rejected: rejectedClaims,
      },
      reports: {
        total: totalReports,
        pending: pendingReports,
        resolved: resolvedReports,
        dismissed: dismissedReports,
      },
      recentActivityTimeline: timeline,
    };

    // Cache analytics summary for 30 seconds
    await cacheService.set(cacheKey, result, 30);
    return result;
  }
}
