import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, XCircle } from 'lucide-react';
import { claimsApi } from '../../lib/claimsApi';
import { Claim } from '../../types/lostAndFound';

interface ClaimsReviewListProps {
  listingId: string;
}

export const ClaimsReviewList: React.FC<ClaimsReviewListProps> = ({ listingId }) => {
  const queryClient = useQueryClient();
  const [feedbackNotes, setFeedbackNotes] = useState<Record<string, string>>({});

  const { data: claims = [], isLoading, isError } = useQuery<Claim[]>({
    queryKey: ['listing-claims', listingId],
    queryFn: () => claimsApi.getListingClaims(listingId),
    refetchInterval: 5000,
  });

  const reviewMutation = useMutation({
    mutationFn: ({ claimId, status, feedback }: { claimId: string; status: 'APPROVED' | 'REJECTED'; feedback?: string }) =>
      claimsApi.reviewClaim(claimId, { status, feedback }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listing-claims', listingId] });
      queryClient.invalidateQueries({ queryKey: ['listing-detail', listingId] });
      queryClient.invalidateQueries({ queryKey: ['marketplace-listings'] });
    },
  });

  if (isLoading) {
    return <div className="p-4 text-center text-xs text-slate-400 animate-pulse">Loading claims...</div>;
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
        Failed to load claims.
      </div>
    );
  }

  if (claims.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
        No ownership claims submitted on this item yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold uppercase tracking-wider text-slate-700">
          Incoming Ownership Claims ({claims.length})
        </h4>
      </div>

      <div className="space-y-4">
        {claims.map((claim) => (
          <div
            key={claim._id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 font-bold text-indigo-700 text-sm">
                  {claim.claimantId?.name?.charAt(0).toUpperCase() || 'S'}
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">{claim.claimantId?.name}</div>
                  <div className="text-xs text-slate-400">
                    Submitted {new Date(claim.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>

              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  claim.status === 'APPROVED'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : claim.status === 'REJECTED'
                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}
              >
                {claim.status}
              </span>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 text-xs text-slate-700 whitespace-pre-line leading-relaxed">
              <div className="font-semibold text-slate-500 uppercase tracking-wider text-[10px] mb-1">
                Submitted Ownership Proof
              </div>
              {claim.description}
            </div>

            {claim.evidence && claim.evidence.length > 0 && (
              <div>
                <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Evidence Photos ({claim.evidence.length})
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {claim.evidence.map((photo, i) => (
                    <a
                      key={i}
                      href={photo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block aspect-square w-16 overflow-hidden rounded-lg border border-slate-200 hover:opacity-80"
                    >
                      <img src={photo} alt="" className="h-full w-full object-cover" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Review actions if PENDING */}
            {claim.status === 'PENDING' && (
              <div className="border-t border-slate-100 pt-3 space-y-3">
                <input
                  type="text"
                  placeholder="Optional review note / handover instructions..."
                  value={feedbackNotes[claim._id] || ''}
                  onChange={(e) =>
                    setFeedbackNotes((prev) => ({ ...prev, [claim._id]: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 focus:outline-none"
                />

                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      reviewMutation.mutate({
                        claimId: claim._id,
                        status: 'APPROVED',
                        feedback: feedbackNotes[claim._id],
                      })
                    }
                    disabled={reviewMutation.isPending}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 py-2 text-xs font-bold text-white shadow hover:bg-emerald-700 transition"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve Claim &amp; Handover
                  </button>

                  <button
                    onClick={() =>
                      reviewMutation.mutate({
                        claimId: claim._id,
                        status: 'REJECTED',
                        feedback: feedbackNotes[claim._id],
                      })
                    }
                    disabled={reviewMutation.isPending}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 transition"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Reject Claim
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
