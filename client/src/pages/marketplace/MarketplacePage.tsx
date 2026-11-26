import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Plus, ShoppingBag, ArrowRight, ChevronLeft, ChevronRight, Inbox, AlertCircle } from 'lucide-react';
import { marketplaceApi } from '../../lib/marketplaceApi';
import { ListingCard } from '../../components/marketplace/ListingCard';
import { CategoryFilter } from '../../components/marketplace/CategoryFilter';
import { ListingFilters } from '../../components/marketplace/ListingFilters';
import { ListingQueryParams } from '../../types/marketplace';
import { useAuth } from '../../hooks/useAuth';

export const MarketplacePage: React.FC = () => {
  const { isAuthenticated } = useAuth();

  const [filters, setFilters] = useState<ListingQueryParams>({
    page: 1,
    limit: 12,
    sortBy: 'newest',
    status: 'ACTIVE',
  });

  // Fetch Categories
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: marketplaceApi.getCategories,
  });

  // Fetch Listings
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['marketplace-listings', filters],
    queryFn: () => marketplaceApi.getListings(filters),
  });

  const handleFilterChange = (updated: Partial<ListingQueryParams>) => {
    setFilters((prev) => ({ ...prev, ...updated }));
  };

  const handleResetFilters = () => {
    setFilters({
      page: 1,
      limit: 12,
      sortBy: 'newest',
      status: 'ACTIVE',
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-950 p-8 sm:p-12 text-white shadow-lg">
        <div className="relative z-10 max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-indigo-200 backdrop-blur border border-white/10">
            <ShoppingBag className="h-3.5 w-3.5 text-indigo-300" />
            Verified Student Marketplace
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Buy, Sell &amp; Exchange on Campus
          </h1>
          <p className="text-sm sm:text-base text-indigo-200">
            Find textbooks, dorm furniture, electronics, and supplies directly from fellow students.
            Safe, local, and zero service fees.
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            {isAuthenticated ? (
              <Link
                to="/marketplace/create"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-indigo-900 shadow hover:bg-indigo-50 transition"
              >
                <Plus className="h-4 w-4 text-indigo-600" />
                Post a Listing
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-indigo-900 shadow hover:bg-indigo-50 transition"
              >
                Sign In to Post
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}

            {isAuthenticated && (
              <Link
                to="/marketplace/my"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur hover:bg-white/20 transition"
              >
                My Listings
              </Link>
            )}
          </div>
        </div>

        {/* Subtle decorative circles */}
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
      </div>

      {/* Category Pills Filter */}
      <CategoryFilter
        categories={categories}
        selectedCategoryId={filters.categoryId || ''}
        onSelectCategory={(id) => handleFilterChange({ categoryId: id || undefined, page: 1 })}
      />

      {/* Search and Secondary Filters */}
      <ListingFilters
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {/* Listings Grid */}
      <div>
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse rounded-2xl border border-slate-200 bg-white p-4 space-y-4"
              >
                <div className="aspect-[4/3] rounded-xl bg-slate-200" />
                <div className="space-y-2">
                  <div className="h-3 w-1/3 rounded bg-slate-200" />
                  <div className="h-4 w-4/5 rounded bg-slate-200" />
                  <div className="h-3 w-full rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center space-y-3">
            <AlertCircle className="mx-auto h-8 w-8 text-rose-500" />
            <h3 className="text-base font-bold text-rose-900">Failed to load marketplace listings</h3>
            <p className="text-xs text-rose-600">{(error as Error)?.message || 'Network error occurred'}</p>
            <button
              onClick={() => refetch()}
              className="rounded-lg bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 transition"
            >
              Try Again
            </button>
          </div>
        ) : data?.listings && data.listings.length > 0 ? (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {data.listings.map((item) => (
                <ListingCard key={item._id} listing={item} />
              ))}
            </div>

            {/* Pagination Controls */}
            {data.pagination && data.pagination.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-slate-200 pt-6">
                <span className="text-xs text-slate-500">
                  Showing page <span className="font-bold text-slate-800">{data.pagination.page}</span> of{' '}
                  <span className="font-bold text-slate-800">{data.pagination.totalPages}</span> ({data.pagination.total} total items)
                </span>

                <div className="flex items-center gap-2">
                  <button
                    disabled={!data.pagination.hasPrevPage}
                    onClick={() => handleFilterChange({ page: filters.page! - 1 })}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </button>

                  <button
                    disabled={!data.pagination.hasNextPage}
                    onClick={() => handleFilterChange({ page: filters.page! + 1 })}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition disabled:opacity-40"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Empty State */
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Inbox className="h-7 w-7" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">No Listings Found</h3>
            <p className="mx-auto max-w-md text-sm text-slate-500">
              We couldn&apos;t find any items matching your active search or filters. Try adjusting your search query or resetting filters.
            </p>
            <button
              onClick={handleResetFilters}
              className="inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-indigo-700 transition"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
