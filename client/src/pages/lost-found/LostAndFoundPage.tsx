import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search as SearchIcon, Plus, AlertCircle, Inbox, HelpCircle } from 'lucide-react';
import { marketplaceApi } from '../../lib/marketplaceApi';
import { ListingCard } from '../../components/marketplace/ListingCard';
import { ListingQueryParams } from '../../types/marketplace';
import { useAuth } from '../../hooks/useAuth';

export const LostAndFoundPage: React.FC = () => {
  const { isAuthenticated } = useAuth();

  const [activeTab, setActiveTab] = useState<'ALL' | 'LOST' | 'FOUND'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const queryParams: ListingQueryParams = {
    page: 1,
    limit: 24,
    search: searchTerm || undefined,
    type: activeTab === 'ALL' ? undefined : activeTab,
    status: 'ACTIVE',
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['lost-found-listings', activeTab, searchTerm],
    queryFn: async () => {
      // In Lost & Found, we filter items of type LOST or FOUND
      const res = await marketplaceApi.getListings(queryParams);
      if (activeTab === 'ALL') {
        res.listings = res.listings.filter((l) => l.type === 'LOST' || l.type === 'FOUND');
      }
      return res;
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-600 via-amber-700 to-orange-800 p-8 sm:p-12 text-white shadow-lg">
        <div className="relative z-10 max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-amber-100 backdrop-blur border border-white/10">
            <HelpCircle className="h-3.5 w-3.5" />
            Campus Lost &amp; Found Portal
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Lost Something or Found an Item?
          </h1>
          <p className="text-sm sm:text-base text-amber-100">
            Report lost belongings, search recovered items found on campus grounds, and verify ownership through structured claims.
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            {isAuthenticated ? (
              <>
                <Link
                  to="/lost-and-found/report?type=FOUND"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-amber-900 shadow hover:bg-amber-50 transition"
                >
                  <Plus className="h-4 w-4 text-amber-600" />
                  Report Found Item
                </Link>
                <Link
                  to="/lost-and-found/report?type=LOST"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur hover:bg-white/20 transition"
                >
                  Report Lost Belonging
                </Link>
                <Link
                  to="/claims/my"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur hover:bg-white/20 transition"
                >
                  Track My Claims
                </Link>
              </>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-amber-900 shadow hover:bg-amber-50 transition"
              >
                Sign In to Report &amp; Claim
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Tabs and Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Toggle Buttons */}
        <div className="flex items-center gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('ALL')}
            className={`flex-1 sm:flex-none rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === 'ALL'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Reports
          </button>
          <button
            onClick={() => setActiveTab('FOUND')}
            className={`flex-1 sm:flex-none rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === 'FOUND'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Found Belongings
          </button>
          <button
            onClick={() => setActiveTab('LOST')}
            className={`flex-1 sm:flex-none rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === 'LOST'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Lost Reports
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-80">
          <SearchIcon className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search items, keys, backpacks, cards..."
            className="w-full rounded-2xl border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-amber-600 focus:outline-none shadow-sm"
          />
        </div>
      </div>

      {/* Listings Grid */}
      <div>
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
                <div className="aspect-[4/3] rounded-xl bg-slate-200" />
                <div className="h-4 w-3/4 rounded bg-slate-200" />
                <div className="h-3 w-1/2 rounded bg-slate-200" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center space-y-3">
            <AlertCircle className="mx-auto h-8 w-8 text-rose-500" />
            <h3 className="text-base font-bold text-rose-900">Failed to load reports</h3>
            <p className="text-xs text-rose-600">{(error as Error)?.message}</p>
            <button
              onClick={() => refetch()}
              className="rounded-lg bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Try Again
            </button>
          </div>
        ) : data?.listings && data.listings.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {data.listings.map((item) => (
              <ListingCard key={item._id} listing={item} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <Inbox className="h-7 w-7" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">No Items Reported</h3>
            <p className="mx-auto max-w-sm text-sm text-slate-500">
              No active lost or found reports match your search criteria.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
