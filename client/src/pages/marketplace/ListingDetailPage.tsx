import { isLostOrFound } from '../../types/marketplace';
import { formatRupees } from '../../lib/utils';
import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  MapPin,
  Calendar,
  Trash2,
  Edit,
  Mail,
  ChevronLeft,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { marketplaceApi } from '../../lib/marketplaceApi';
import { useAuth } from '../../hooks/useAuth';
import { chatApi } from '../../lib/chatApi';
import { ClaimModal } from '../../components/claims/ClaimModal';
import { ClaimsReviewList } from '../../components/claims/ClaimsReviewList';

export const ListingDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [selectedImage, setSelectedImage] = useState(0);
  const [actionError, setActionError] = useState('');
  const [isClaimModalOpen, setIsClaimModalOpen] = useState(false);

  const { data: listing, isLoading, isError, error } = useQuery({
    queryKey: ['listing-detail', id],
    queryFn: () => marketplaceApi.getListingById(id!),
    enabled: !!id,
  });

  const deleteMutation = useMutation({
    mutationFn: () => marketplaceApi.deleteListing(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['marketplace-listings'] });
      navigate('/marketplace');
    },
    onError: (err: any) => {
      setActionError(err.message || 'Failed to delete listing');
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: (newStatus: any) => marketplaceApi.updateListingStatus(id!, newStatus),
    onSuccess: (updated) => {
      queryClient.setQueryData(['listing-detail', id], updated);
      queryClient.invalidateQueries({ queryKey: ['marketplace-listings'] });
    },
    onError: (err: any) => {
      setActionError(err.message || 'Failed to update listing status');
    },
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center animate-pulse space-y-4">
        <div className="h-64 w-full rounded-3xl bg-slate-200" />
        <div className="h-8 w-1/3 rounded bg-slate-200 mx-auto" />
      </div>
    );
  }

  if (isError || !listing) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center space-y-4">
        <AlertCircle className="mx-auto h-12 w-12 text-rose-500" />
        <h2 className="text-xl font-bold text-slate-900">Listing Not Found</h2>
        <p className="text-sm text-slate-500">{(error as Error)?.message || 'The listing may have been removed or does not exist.'}</p>
        <Link
          to="/marketplace"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const isOwner = user && (user.id === listing.ownerId._id || user.role === 'ADMIN');

  const images = listing.images && listing.images.length > 0
    ? listing.images
    : ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80'];

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to permanently delete this listing?')) {
      deleteMutation.mutate();
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Navigation Breadcrumb */}
      <Link
        to="/marketplace"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to Marketplace
      </Link>

      {actionError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {actionError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Image Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-sm">
            <img
              src={images[selectedImage]}
              alt={listing.title}
              className="h-full w-full object-cover"
            />
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`relative aspect-square w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    selectedImage === idx ? 'border-indigo-600 ring-2 ring-indigo-200' : 'border-slate-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Listing Details & Seller Actions */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 border border-indigo-200">
                {listing.categoryId?.name}
              </span>
              {!isLostOrFound(listing.type) && (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                  Condition: {listing.condition.replace('_', ' ')}
                </span>
              )}
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  listing.status === 'ACTIVE'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : listing.status === 'RESERVED'
                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {listing.status}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
              {listing.title}
            </h1>

            {!isLostOrFound(listing.type) && (
              <div className="text-3xl font-black text-indigo-600">
                {listing.type === 'FREE' ? 'FREE' : formatRupees(listing.price)}
              </div>
            )}
          </div>

          {/* Description */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Description</h3>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {listing.description}
            </p>
          </div>

          {/* Metadata */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-indigo-600 shrink-0" />
              <span>Campus Location: <strong className="text-slate-800">{listing.location}</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-indigo-600 shrink-0" />
              <span>Posted: <strong className="text-slate-800">{new Date(listing.createdAt).toLocaleDateString()}</strong></span>
            </div>
          </div>

          {/* Seller Profile Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 font-bold text-indigo-700 text-lg shadow-inner">
                {listing.ownerId?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">{listing.ownerId?.name}</div>
                <div className="text-xs text-slate-400">{listing.ownerId?.email}</div>
                <span className="text-[10px] font-semibold text-indigo-600 uppercase tracking-wider">
                  Verified {listing.ownerId?.role}
                </span>
              </div>
            </div>
          </div>

          {/* Owner / Admin Management Controls */}
          {isOwner ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Listing Management</h4>
              <div className="flex flex-wrap gap-2">
                <Link
                  to={`/marketplace/${listing._id}/edit`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow hover:bg-indigo-700 transition"
                >
                  <Edit className="h-3.5 w-3.5" />
                  Edit Listing
                </Link>

                {listing.status === 'ACTIVE' && (
                  <button
                    onClick={() => updateStatusMutation.mutate('RESERVED')}
                    disabled={updateStatusMutation.isPending}
                    className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 transition"
                  >
                    Mark as Reserved
                  </button>
                )}

                {listing.status === 'RESERVED' && (
                  <button
                    onClick={() => updateStatusMutation.mutate('ACTIVE')}
                    disabled={updateStatusMutation.isPending}
                    className="rounded-lg border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition"
                  >
                    Mark as Active
                  </button>
                )}

                {listing.status !== 'COMPLETED' && (
                  <button
                    onClick={() => updateStatusMutation.mutate('COMPLETED')}
                    disabled={updateStatusMutation.isPending}
                    className="rounded-lg border border-slate-300 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-900 transition"
                  >
                    Mark as Sold / Completed
                  </button>
                )}

                <button
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {(listing.type === 'FOUND' || listing.type === 'LOST') && (
                <button
                  onClick={() => {
                    if (!user) {
                      navigate('/login');
                      return;
                    }
                    setIsClaimModalOpen(true);
                  }}
                  disabled={listing.status === 'COMPLETED'}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 py-3.5 text-sm font-bold text-white shadow-md hover:bg-amber-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {listing.status === 'COMPLETED' ? 'Claim Resolved' : 'Submit Ownership Claim'}
                </button>
              )}

              <button
                onClick={async () => {
                  if (!user) {
                    navigate('/login');
                    return;
                  }
                  try {
                    const conv = await chatApi.getOrCreateConversation(
                      listing.ownerId._id,
                      listing._id,
                    );
                    navigate(`/messages?conversationId=${conv._id}`);
                  } catch (err: any) {
                    setActionError(err.message || 'Failed to start conversation');
                  }
                }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-md hover:bg-indigo-700 transition"
              >
                <Mail className="h-4 w-4" />
                Message {listing.type === 'FOUND' || listing.type === 'LOST' ? 'Reporter' : 'Seller'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Owner Claims Review Section for Lost/Found Listings */}
      {isOwner && (listing.type === 'FOUND' || listing.type === 'LOST') && (
        <div id="ownership-claims" className="pt-8 border-t border-slate-200">
          <ClaimsReviewList listingId={listing._id} />
        </div>
      )}

      {/* Claim Modal */}
      <ClaimModal
        listingId={listing._id}
        listingTitle={listing.title}
        isOpen={isClaimModalOpen}
        onClose={() => setIsClaimModalOpen(false)}
      />
    </div>
  );
};
