import React from 'react';
import { Search, X } from 'lucide-react';
import { ListingQueryParams, ListingType, ListingCondition } from '../../types/marketplace';

interface ListingFiltersProps {
  filters: ListingQueryParams;
  onChange: (updated: Partial<ListingQueryParams>) => void;
  onReset: () => void;
}

export const ListingFilters: React.FC<ListingFiltersProps> = ({
  filters,
  onChange,
  onReset,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-4">
      {/* Search Input and Type tabs */}
      <div className="flex flex-col md:flex-row gap-3">
        {/* Search box */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={filters.search || ''}
            onChange={(e) => onChange({ search: e.target.value, page: 1 })}
            placeholder="Search textbooks, electronics, furniture, dorm essentials..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-600 focus:outline-none"
          />
        </div>

        {/* Listing Type Tabs */}
        <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
          {(['ALL', 'SELL', 'FREE'] as const).map((t) => {
            const isActive = (!filters.type && t === 'ALL') || filters.type === t;
            return (
              <button
                key={t}
                onClick={() => onChange({ type: t === 'ALL' ? undefined : (t as ListingType), page: 1 })}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                  isActive
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t === 'ALL' ? 'All Types' : t === 'SELL' ? 'For Sale' : 'Free Giveaways'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Row: Sort, Condition, Price */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* Condition Selector */}
          <select
            value={filters.condition || ''}
            onChange={(e) =>
              onChange({ condition: e.target.value ? (e.target.value as ListingCondition) : undefined, page: 1 })
            }
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none"
          >
            <option value="">Any Condition</option>
            <option value="NEW">Brand New</option>
            <option value="LIKE_NEW">Like New</option>
            <option value="GOOD">Good</option>
            <option value="FAIR">Fair</option>
            <option value="POOR">Poor</option>
          </select>

          {/* Min Price */}
          <input
            type="number"
            min="0"
            value={filters.minPrice ?? ''}
            onChange={(e) =>
              onChange({
                minPrice: e.target.value ? Number(e.target.value) : undefined,
                page: 1,
              })
            }
            placeholder="Min $"
            className="w-20 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none"
          />

          {/* Max Price */}
          <input
            type="number"
            min="0"
            value={filters.maxPrice ?? ''}
            onChange={(e) =>
              onChange({
                maxPrice: e.target.value ? Number(e.target.value) : undefined,
                page: 1,
              })
            }
            placeholder="Max $"
            className="w-20 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none"
          />

          {/* Sort By */}
          <select
            value={filters.sortBy || 'newest'}
            onChange={(e) => onChange({ sortBy: e.target.value as any, page: 1 })}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        {/* Clear Filters Button */}
        <button
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-rose-600 transition"
        >
          <X className="h-3.5 w-3.5" />
          Clear Filters
        </button>
      </div>
    </div>
  );
};
