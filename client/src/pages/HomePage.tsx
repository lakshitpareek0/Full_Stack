import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Search, Database, Server, Cpu, CheckCircle2, AlertCircle } from 'lucide-react';
import { useHealth } from '../hooks/useHealth';

export const HomePage: React.FC = () => {
  const { data: health, isLoading, isError, error, refetch } = useHealth();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-3 py-1 text-xs font-semibold text-indigo-700 shadow-sm">
          <span className="flex h-2 w-2 rounded-full bg-indigo-600 animate-pulse"></span>
          Repository Foundation & Architecture Active
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
          CampusLoop
        </h1>
        <p className="text-lg sm:text-xl text-slate-600 font-medium">
          Smart Campus Marketplace and Lost &amp; Found Platform
        </p>
        <p className="text-sm text-slate-500 max-w-2xl mx-auto">
          A centralized digital hub built for students to exchange goods, recover lost items,
          communicate safely in real time, and organize campus life.
        </p>
      </div>

      {/* Live System Diagnostics / Architecture Card */}
      <div className="mt-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-slate-100 gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Server className="h-5 w-5 text-indigo-600" />
                <h2 className="text-xl font-bold text-slate-900">System Architecture &amp; Connectivity</h2>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Real-time verification of frontend-to-backend communication, runtime metrics, and MongoDB state.
              </p>
            </div>
            <button
              onClick={() => refetch()}
              className="inline-flex items-center justify-center rounded-lg bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition"
            >
              Refresh Status
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
            {/* Backend Service Status */}
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">API Server</span>
                <Server className="h-4 w-4 text-slate-400" />
              </div>
              {isLoading ? (
                <div className="text-sm text-slate-500 animate-pulse">Checking API status...</div>
              ) : isError ? (
                <div>
                  <div className="flex items-center gap-2 text-rose-600 font-bold text-base">
                    <AlertCircle className="h-4 w-4" />
                    Offline / Unreachable
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{(error as Error)?.message || 'Cannot reach API'}</p>
                </div>
              ) : (
                <div>
                  <div className="flex items-center gap-2 text-emerald-600 font-bold text-base">
                    <CheckCircle2 className="h-4 w-4" />
                    Status: {health?.status}
                  </div>
                  <div className="mt-2 space-y-1 text-xs text-slate-600">
                    <div>Environment: <span className="font-semibold text-slate-800">{health?.environment}</span></div>
                    <div>Uptime: <span className="font-semibold text-slate-800">{health?.uptimeSeconds}s</span></div>
                    <div>Version: <span className="font-semibold text-slate-800">{health?.version}</span></div>
                  </div>
                </div>
              )}
            </div>

            {/* Database Status */}
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Database (MongoDB)</span>
                <Database className="h-4 w-4 text-slate-400" />
              </div>
              {isLoading ? (
                <div className="text-sm text-slate-500 animate-pulse">Checking MongoDB...</div>
              ) : isError ? (
                <div className="text-xs text-slate-500">Database status unavailable when API is offline</div>
              ) : (
                <div>
                  <div className="flex items-center gap-2 font-bold text-base">
                    {health?.database.connected ? (
                      <span className="flex items-center gap-2 text-emerald-600">
                        <CheckCircle2 className="h-4 w-4" />
                        Connected
                      </span>
                    ) : (
                      <span className="flex items-center gap-2 text-amber-600">
                        <AlertCircle className="h-4 w-4" />
                        Configured ({health?.database.status})
                      </span>
                    )}
                  </div>
                  <div className="mt-2 space-y-1 text-xs text-slate-600">
                    <div>Driver: <span className="font-semibold text-slate-800">Mongoose</span></div>
                    <div>State: <span className="font-semibold text-slate-800">{health?.database.status}</span></div>
                    {health?.database.host && (
                      <div>Host: <span className="font-semibold text-slate-800">{health?.database.host}</span></div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* System Resources */}
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Runtime &amp; Memory</span>
                <Cpu className="h-4 w-4 text-slate-400" />
              </div>
              {isLoading ? (
                <div className="text-sm text-slate-500 animate-pulse">Reading system metrics...</div>
              ) : isError ? (
                <div className="text-xs text-slate-500">Metrics unavailable</div>
              ) : (
                <div className="space-y-1 text-xs text-slate-600">
                  <div>Node: <span className="font-semibold text-slate-800">{health?.system.nodeVersion}</span></div>
                  <div>Platform: <span className="font-semibold text-slate-800">{health?.system.platform}</span></div>
                  <div>Heap Used: <span className="font-semibold text-slate-800">{health?.system.memoryUsageMB.heapUsed} MB</span></div>
                  <div>Free Memory: <span className="font-semibold text-slate-800">{health?.system.freeMemoryMB} MB</span></div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Feature Architecture Cards */}
      <div className="mt-12">
        <h3 className="text-lg font-bold text-slate-900 mb-6">Application Module Architecture</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link
            to="/marketplace"
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow hover:border-indigo-200 transition group"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 mb-4 group-hover:bg-indigo-600 group-hover:text-white transition">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <h4 className="font-bold text-slate-900 text-base">Campus Marketplace</h4>
            <p className="text-xs text-slate-500 mt-2">
              Browse, buy, and sell second-hand academic essentials, electronics, and books across campus.
            </p>
            <span className="inline-block mt-4 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md">
              Live in Phase 3-4 ✓
            </span>
          </Link>

          <Link
            to="/lost-and-found"
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow hover:border-amber-200 transition group"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-50 text-amber-600 mb-4 group-hover:bg-amber-600 group-hover:text-white transition">
              <Search className="h-6 w-6" />
            </div>
            <h4 className="font-bold text-slate-900 text-base">Lost &amp; Found</h4>
            <p className="text-xs text-slate-500 mt-2">
              Report lost and found items with evidence upload and structured ownership claim verification.
            </p>
            <span className="inline-block mt-4 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md">
              Live in Phase 5 ✓
            </span>
          </Link>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow transition">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 mb-4">
              <Database className="h-6 w-6" />
            </div>
            <h4 className="font-bold text-slate-900 text-base">Real-Time Messaging</h4>
            <p className="text-xs text-slate-500 mt-2">
              Direct student-to-student conversations with instant notifications powered by Socket.IO.
            </p>
            <span className="inline-block mt-4 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md">
              Planned for Phase 6
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow transition">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-50 text-purple-600 mb-4">
              <Server className="h-6 w-6" />
            </div>
            <h4 className="font-bold text-slate-900 text-base">Admin &amp; Moderation</h4>
            <p className="text-xs text-slate-500 mt-2">
              Comprehensive role-based moderation, analytics dashboards, and report resolution workflows.
            </p>
            <span className="inline-block mt-4 text-[11px] font-semibold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-md">
              Planned for Phase 8
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
