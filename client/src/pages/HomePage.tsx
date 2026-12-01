import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ShoppingBag, Search, MessagesSquare, Database, Server, Cpu, CheckCircle2, AlertCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useHealth } from '../hooks/useHealth';
import { marketplaceApi } from '../lib/marketplaceApi';
import { ListingCard } from '../components/marketplace/ListingCard';
import SpotlightCard from '../components/spotlight/SpotlightCard';

const destinations = [
  { title: 'Marketplace', copy: 'Buy and sell student essentials', path: '/marketplace', icon: ShoppingBag, tone: 'mint' },
  { title: 'Lost & Found', copy: 'Report an item or claim yours', path: '/lost-and-found', icon: Search, tone: 'peach' },
  { title: 'Messages', copy: 'Arrange a pickup or handover', path: '/messages', icon: MessagesSquare, tone: 'lilac' },
];

export function HomePage() {
  const { data: health, isLoading, isError, error, refetch } = useHealth();
  const recent = useQuery({
    queryKey: ['marketplace-listings', 'home'],
    queryFn: () => marketplaceApi.getListings({ status: 'ACTIVE', limit: 4, sortBy: 'newest' }),
  });

  return (
    <div className="home mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <section className="campus-hero">
        <div className="hero-photo" aria-hidden="true" />
        <div className="hero-content">
          <h1>The campus<br /><em>exchange.</em></h1>
          <p>Shop secondhand, find lost belongings, and connect with students nearby.</p>
          <Link className="hero-button" to="/marketplace">Explore marketplace <ArrowRight size={18} /></Link>
        </div>
      </section>
      <nav className="destination-grid" aria-label="Campus services">
        {destinations.map(({ title, copy, path, icon: Icon, tone }) => (
          <SpotlightCard key={path} theme="light" spotlightColor="#4b956c" intensity={0.65} className="destination-card">
            <Link to={path}>
              <span className={'destination-icon ' + tone}><Icon size={23} /></span>
              <span><strong>{title}</strong><small>{copy}</small></span>
              <ArrowUpRight size={17} className="destination-arrow" />
            </Link>
          </SpotlightCard>
        ))}
      </nav>
      <section className="recent-section">
        <div className="section-heading"><h2>Latest listings</h2><Link to="/marketplace">View all <ArrowRight size={16} /></Link></div>
        {recent.data?.listings.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recent.data.listings.map(listing => <ListingCard key={listing._id} listing={listing} />)}
          </div>
        ) : <p>{recent.isLoading ? 'Loading listings?' : recent.isError ? 'Listings are temporarily unavailable.' : 'No active listings yet.'}</p>}
      </section>
      <details className="service-status"><summary>Service status</summary>
      {/* Live System Diagnostics / Architecture Card */}
      <div className="mt-3">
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

      </details>
    </div>
  );
}
