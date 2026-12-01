import { isLostOrFound } from '../../types/marketplace';
import { formatRupees } from '../../lib/utils';
import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Tag } from 'lucide-react';
import { Listing } from '../../types/marketplace';

interface ListingCardProps {
  listing: Listing;
}

export const ListingCard: React.FC<ListingCardProps> = ({ listing }) => {
  const imageUrl =
    listing.images && listing.images.length > 0
      ? listing.images[0]
      : 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80';

  const formatPrice = (price: number, type: string) => {
    if (type === 'FREE') return 'FREE';
    if (type === 'LOST') return 'LOST';
    if (type === 'FOUND') return 'FOUND';
    return formatRupees(price);
  };

  const getStatusBadge = (status: string) => {
    if (status === 'RESERVED') {
      return (
        <span className="rounded-full bg-amber-500/90 backdrop-blur px-2.5 py-0.5 text-[11px] font-bold text-white shadow">
          RESERVED
        </span>
      );
    }
    if (status === 'COMPLETED') {
      return (
        <span className="rounded-full bg-slate-700/90 backdrop-blur px-2.5 py-0.5 text-[11px] font-bold text-white shadow">
          SOLD
        </span>
      );
    }
    return null;
  };

  return (
    <Link
      to={`/marketplace/${listing._id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition duration-200"
    >
      {/* Image & Badges */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <img
          src={imageUrl}
          alt={listing.title}
          className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
          loading="lazy"
        />

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {!isLostOrFound(listing.type) && (
            <span className="rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-bold text-slate-800 shadow-sm backdrop-blur">
              {listing.condition.replace('_', ' ')}
            </span>
          )}
          {getStatusBadge(listing.status)}
        </div>

        {/* Price Tag Overlay */}
        <div className="absolute bottom-3 right-3">
          <span
            className={`rounded-lg px-2.5 py-1 text-xs font-black shadow-md ${
              listing.type === 'FREE'
                ? 'bg-emerald-600 text-white'
                : listing.type === 'SELL'
                ? 'bg-indigo-600 text-white'
                : 'bg-amber-600 text-white'
            }`}
          >
            {formatPrice(listing.price, listing.type)}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4 justify-between space-y-3">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
            <Tag className="h-3 w-3" />
            <span>{listing.categoryId?.name || 'General'}</span>
          </div>

          <h3 className="mt-1 line-clamp-1 text-base font-bold text-slate-900 group-hover:text-indigo-600 transition">
            {listing.title}
          </h3>

          <p className="mt-1 line-clamp-2 text-xs text-slate-500 leading-relaxed">
            {listing.description}
          </p>
        </div>

        {/* Meta / Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-400">
          <div className="flex items-center gap-1 line-clamp-1 max-w-[180px]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{listing.location || 'Campus'}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 font-bold text-[10px] text-slate-700">
              {listing.ownerId?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <span className="truncate max-w-[80px]">{listing.ownerId?.name || 'Student'}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};
