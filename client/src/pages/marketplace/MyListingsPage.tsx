import { isLostOrFound } from '../../types/marketplace';
import { formatRupees } from '../../lib/utils';
import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Plus, Eye, Edit, Inbox } from 'lucide-react';
import { marketplaceApi } from '../../lib/marketplaceApi';
import { Listing } from '../../types/marketplace';

export const MyListingsPage: React.FC = () => {
  const { data: listings = [], isLoading, isError, error } = useQuery<Listing[]>({
    queryKey: ['my-listings'],
    queryFn: marketplaceApi.getMyListings,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">My Listings</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your active, reserved, and completed campus marketplace items.
          </p>
        </div>

        <Link
          to="/marketplace/create"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow hover:bg-indigo-700 transition"
        >
          <Plus className="h-4 w-4" />
          Create New Listing
        </Link>
      </div>

      {isLoading ? (
        <div className="p-12 text-center text-sm text-slate-500 animate-pulse">
          Loading your listings...
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
          {(error as Error)?.message || 'Failed to fetch your listings'}
        </div>
      ) : listings.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((item) => (
            <div
              key={item._id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm justify-between space-y-4"
            >
              <div className="flex gap-4">
                <img
                  src={
                    item.images && item.images.length > 0
                      ? item.images[0]
                      : 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=300&q=80'
                  }
                  alt=""
                  className="h-20 w-20 rounded-xl object-cover bg-slate-100 shrink-0"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        item.status === 'ACTIVE'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : item.status === 'RESERVED'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {item.status}
                    </span>
                    {!isLostOrFound(item.type) && (
                      <span className="text-xs font-black text-indigo-600">
                        {item.type === 'FREE' ? 'FREE' : formatRupees(item.price)}
                      </span>
                    )}
                  </div>
                  <h3 className="line-clamp-1 font-bold text-slate-900 text-sm">{item.title}</h3>
                  <p className="line-clamp-1 text-xs text-slate-500">{item.categoryId?.name}</p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <span className="text-slate-400">
                  {new Date(item.createdAt).toLocaleDateString()}
                </span>
                <div className="flex items-center gap-2">
                  <Link
                    to={`/marketplace/${item._id}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-slate-700 hover:bg-slate-50 transition"
                  >
                    <Eye className="h-3.5 w-3.5 text-slate-500" />
                    View
                  </Link>
                  <Link
                    to={`/marketplace/${item._id}/edit`}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-indigo-700 font-semibold hover:bg-indigo-100 transition"
                  >
                    <Edit className="h-3.5 w-3.5" />
                    Edit
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Inbox className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">No Listings Created Yet</h3>
          <p className="mx-auto max-w-sm text-sm text-slate-500">
            You haven&apos;t posted any items for sale or giveaway yet. Post your first listing to connect with other students!
          </p>
          <Link
            to="/marketplace/create"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-indigo-700 transition"
          >
            <Plus className="h-4 w-4" />
            Post Your First Listing
          </Link>
        </div>
      )}
    </div>
  );
};
