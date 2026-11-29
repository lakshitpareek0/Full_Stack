export interface Report {
  _id: string;
  reporterId: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
  targetType: 'LISTING' | 'USER' | 'CLAIM';
  targetId: string;
  reason: string;
  details?: string;
  status: 'PENDING' | 'RESOLVED' | 'DISMISSED';
  resolutionNotes?: string;
  resolvedBy?: {
    _id: string;
    name: string;
    email: string;
  };
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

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
