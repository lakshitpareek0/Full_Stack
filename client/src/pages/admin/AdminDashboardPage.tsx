import { IncomingClaims } from '../../components/claims/IncomingClaims';
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Users,
  ShoppingBag,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  TrendingUp,
  Inbox,
  Filter,
} from 'lucide-react';
import { adminApi } from '../../lib/adminApi';
import { Report } from '../../types/admin';

export const AdminDashboardPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedTab, setSelectedTab] = useState<'ANALYTICS' | 'REPORTS'>('ANALYTICS');
  const [reportFilter, setReportFilter] = useState<'ALL' | 'PENDING' | 'RESOLVED' | 'DISMISSED'>('ALL');
  const [resolvingReport, setResolvingReport] = useState<Report | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState('');

  // Fetch Analytics
  const {
    data: analytics,
    isLoading: isLoadingAnalytics,
    refetch: refetchAnalytics,
  } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: () => adminApi.getAnalytics(),
  });

  // Fetch Reports
  const { data: reports = [], isLoading: isLoadingReports } = useQuery({
    queryKey: ['admin-reports', reportFilter],
    queryFn: () => adminApi.getReports(reportFilter === 'ALL' ? undefined : reportFilter),
  });

  // Resolve Mutation
  const resolveMutation = useMutation({
    mutationFn: ({ id, status, notes }: { id: string; status: 'RESOLVED' | 'DISMISSED'; notes?: string }) =>
      adminApi.resolveReport(id, status, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
      queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
      setResolvingReport(null);
      setResolutionNotes('');
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Admin Control Center</h1>
            <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-bold text-purple-800 border border-purple-200">
              Staff Portal
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time platform metrics, content moderation reports, and student management.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/admin/users"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm transition"
          >
            <Users className="h-4 w-4 text-purple-600" />
            Manage Users
          </Link>
          <button
            onClick={() => refetchAnalytics()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-3.5 py-2 text-xs font-bold text-white shadow hover:bg-purple-700 transition"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh Data
          </button>
        </div>
      </div>

      <IncomingClaims />

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setSelectedTab('ANALYTICS')}
          className={`flex items-center gap-2 border-b-2 py-3 px-4 text-sm font-bold transition ${
            selectedTab === 'ANALYTICS'
              ? 'border-purple-600 text-purple-700'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <TrendingUp className="h-4 w-4" />
          Analytics & Overview
        </button>
        <button
          onClick={() => setSelectedTab('REPORTS')}
          className={`flex items-center gap-2 border-b-2 py-3 px-4 text-sm font-bold transition ${
            selectedTab === 'REPORTS'
              ? 'border-purple-600 text-purple-700'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <ShieldAlert className="h-4 w-4" />
          Content Reports ({analytics?.reports?.pending || 0})
        </button>
      </div>

      {/* Analytics Tab */}
      {selectedTab === 'ANALYTICS' && (
        <div className="space-y-8">
          {/* Key KPI Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
                <span>Total Users</span>
                <Users className="h-4 w-4 text-purple-600" />
              </div>
              <div className="text-3xl font-black text-slate-900">
                {isLoadingAnalytics ? '...' : analytics?.users?.total}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-emerald-600">{analytics?.users?.active} active</span>
                <span>•</span>
                <span className="font-semibold text-rose-500">{analytics?.users?.suspended} suspended</span>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
                <span>Total Listings</span>
                <ShoppingBag className="h-4 w-4 text-indigo-600" />
              </div>
              <div className="text-3xl font-black text-slate-900">
                {isLoadingAnalytics ? '...' : analytics?.listings?.total}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-indigo-600">{analytics?.listings?.active} active</span>
                <span>•</span>
                <span className="font-semibold text-emerald-600">{analytics?.listings?.completed} sold</span>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
                <span>Ownership Claims</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              </div>
              <div className="text-3xl font-black text-slate-900">
                {isLoadingAnalytics ? '...' : analytics?.claims?.total}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-amber-600">{analytics?.claims?.pending} pending</span>
                <span>•</span>
                <span className="font-semibold text-emerald-600">{analytics?.claims?.approved} approved</span>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
                <span>Pending Reports</span>
                <AlertTriangle className="h-4 w-4 text-rose-500" />
              </div>
              <div className="text-3xl font-black text-slate-900">
                {isLoadingAnalytics ? '...' : analytics?.reports?.pending}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-slate-600">{analytics?.reports?.total} total reports</span>
              </div>
            </div>
          </div>

          {/* Activity Breakdown & Timeline Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* 7-Day Activity Volume Timeline */}
            <div className="lg:col-span-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">7-Day Campus Activity Volume</h3>
                  <p className="text-xs text-slate-400">Combined new listings and ownership claims</p>
                </div>
                <div className="flex items-center gap-4 text-xs font-semibold">
                  <span className="flex items-center gap-1.5 text-indigo-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-indigo-600"></span> Listings
                  </span>
                  <span className="flex items-center gap-1.5 text-emerald-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span> Claims
                  </span>
                </div>
              </div>

              {/* Responsive SVG Bar Chart */}
              <div className="pt-6">
                <div className="grid grid-cols-7 gap-2 items-end h-48 border-b border-slate-100 pb-2">
                  {analytics?.recentActivityTimeline?.map((day, idx) => {
                    const totalDay = day.listings + day.claims;
                    const heightPercent = Math.min(100, Math.max(15, totalDay * 18));

                    return (
                      <div key={idx} className="flex flex-col items-center gap-2 h-full justify-end group">
                        <div className="text-[10px] font-bold text-slate-400 group-hover:text-indigo-600">
                          {totalDay}
                        </div>
                        <div className="w-full max-w-[36px] bg-slate-100 rounded-xl overflow-hidden flex flex-col justify-end" style={{ height: `${heightPercent}%` }}>
                          <div style={{ height: `${(day.listings / (totalDay || 1)) * 100}%` }} className="bg-indigo-600 w-full" />
                          <div style={{ height: `${(day.claims / (totalDay || 1)) * 100}%` }} className="bg-emerald-500 w-full" />
                        </div>
                        <span className="text-[10px] font-semibold text-slate-500 truncate w-full text-center">
                          {day.date}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Inventory Type Breakdown */}
            <div className="lg:col-span-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900">Listings by Type</h3>
              <div className="space-y-3 pt-2">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-600">
                    <span>Marketplace For Sale</span>
                    <span className="font-bold text-slate-900">{analytics?.listings?.byType?.sell || 0}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full"
                      style={{ width: `${((analytics?.listings?.byType?.sell || 0) / (analytics?.listings?.total || 1)) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-600">
                    <span>Lost Item Reports</span>
                    <span className="font-bold text-slate-900">{analytics?.listings?.byType?.lost || 0}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-rose-500 rounded-full"
                      style={{ width: `${((analytics?.listings?.byType?.lost || 0) / (analytics?.listings?.total || 1)) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-600">
                    <span>Found Item Reports</span>
                    <span className="font-bold text-slate-900">{analytics?.listings?.byType?.found || 0}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full"
                      style={{ width: `${((analytics?.listings?.byType?.found || 0) / (analytics?.listings?.total || 1)) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-600">
                    <span>Free Items & Giveaways</span>
                    <span className="font-bold text-slate-900">{analytics?.listings?.byType?.free || 0}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${((analytics?.listings?.byType?.free || 0) / (analytics?.listings?.total || 1)) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reports Tab */}
      {selectedTab === 'REPORTS' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
              <Filter className="h-4 w-4 text-slate-400 ml-2" />
              {(['ALL', 'PENDING', 'RESOLVED', 'DISMISSED'] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => setReportFilter(status)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    reportFilter === status
                      ? 'bg-purple-600 text-white shadow'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {isLoadingReports ? (
            <div className="p-12 text-center text-xs text-slate-400 animate-pulse">Loading reports...</div>
          ) : reports.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center space-y-3 shadow-sm">
              <Inbox className="h-10 w-10 mx-auto text-slate-300" />
              <h3 className="text-sm font-bold text-slate-800">No Content Reports Found</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                No user reports match the selected criteria. CampusLoop content moderation queue is clean.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-4">Reporter</th>
                      <th className="px-6 py-4">Target Type</th>
                      <th className="px-6 py-4">Reason &amp; Details</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reports.map((report) => (
                      <tr key={report._id} className="hover:bg-slate-50/70 transition">
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-900">{report.reporterId?.name}</div>
                          <div className="text-[11px] text-slate-400">{report.reporterId?.email}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-700">
                            {report.targetType}
                          </span>
                        </td>
                        <td className="px-6 py-4 max-w-md">
                          <div className="font-semibold text-slate-800">{report.reason}</div>
                          {report.details && (
                            <div className="text-[11px] text-slate-500 truncate mt-0.5">{report.details}</div>
                          )}
                          {report.resolutionNotes && (
                            <div className="text-[11px] text-purple-700 italic mt-1">
                              Note: {report.resolutionNotes}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              report.status === 'PENDING'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : report.status === 'RESOLVED'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {report.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {report.status === 'PENDING' ? (
                            <button
                              onClick={() => setResolvingReport(report)}
                              className="rounded-lg bg-purple-600 px-3 py-1.5 text-xs font-semibold text-white shadow hover:bg-purple-700 transition"
                            >
                              Review &amp; Resolve
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-400">Completed</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Resolution Modal */}
      {resolvingReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900">Resolve Content Report</h3>
            <p className="text-xs text-slate-500">
              Report Reason: <strong className="text-slate-800">{resolvingReport.reason}</strong>
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Moderator Notes</label>
              <textarea
                rows={3}
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder="Enter actions taken or justification..."
                className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 focus:border-purple-600 focus:outline-none"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setResolvingReport(null)}
                className="flex-1 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() =>
                  resolveMutation.mutate({
                    id: resolvingReport._id,
                    status: 'DISMISSED',
                    notes: resolutionNotes,
                  })
                }
                className="flex-1 rounded-xl border border-slate-200 bg-slate-100 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                Dismiss
              </button>
              <button
                type="button"
                onClick={() =>
                  resolveMutation.mutate({
                    id: resolvingReport._id,
                    status: 'RESOLVED',
                    notes: resolutionNotes,
                  })
                }
                className="flex-1 rounded-xl bg-purple-600 py-2 text-xs font-bold text-white shadow hover:bg-purple-700"
              >
                Resolve
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
