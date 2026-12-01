import { IncomingClaims } from '../../components/claims/IncomingClaims';
import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ShieldCheck, ArrowRight, Eye, Inbox, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { claimsApi } from '../../lib/claimsApi';
import { Claim } from '../../types/lostAndFound';

import { useAuthStore } from '../../stores/authStore';

export const MyClaimsPage: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const { data: claims = [], isLoading, isError, error } = useQuery<Claim[]>({
    queryKey: ['my-claims', user?.id],
    refetchInterval: 5000,
    queryFn: claimsApi.getMyClaims,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-indigo-600" />
            <h1 className="text-3xl font-extrabold text-slate-900">My Ownership Claims</h1>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Track ownership claims you have submitted to recover lost belongings on campus.
          </p>
        </div>

        <Link
          to="/lost-and-found"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow hover:bg-indigo-700 transition"
        >
          Browse Lost &amp; Found
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <IncomingClaims />
      <h2 className="text-lg font-bold">Claims you submitted</h2>
      {isLoading ? (
        <div className="p-12 text-center text-sm text-slate-500 animate-pulse">Loading claims...</div>
      ) : isError ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
          {(error as Error)?.message || 'Failed to load claims'}
        </div>
      ) : claims.length > 0 ? (
        <div className="space-y-4">
          {claims.map((claim) => (
            <div
              key={claim._id}
              className="flex flex-col sm:flex-row sm:items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm gap-6"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      claim.status === 'APPROVED'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : claim.status === 'REJECTED'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {claim.status === 'APPROVED' && <CheckCircle2 className="h-3.5 w-3.5" />}
                    {claim.status === 'REJECTED' && <XCircle className="h-3.5 w-3.5" />}
                    {claim.status === 'PENDING' && <Clock className="h-3.5 w-3.5" />}
                    {claim.status}
                  </span>

                  <span className="text-xs text-slate-400">
                    Submitted {new Date(claim.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900">
                  {claim.listingId?.title || 'Unknown Item'}
                </h3>

                <p className="text-xs text-slate-600 line-clamp-2">
                  <strong className="text-slate-700">Your Proof: </strong>
                  {claim.description}
                </p>

                {claim.feedback && (
                  <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700 border border-slate-100">
                    <strong className="text-slate-900">Finder Feedback: </strong>
                    {claim.feedback}
                  </div>
                )}
              </div>

              {claim.listingId && (
                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                  <span className="text-xs text-slate-400">
                    Found at: <strong className="text-slate-700">{claim.listingId.location || 'Campus'}</strong>
                  </span>
                  <Link
                    to={`/marketplace/${claim.listingId._id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View Listing
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Inbox className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">No Claims Submitted</h3>
          <p className="mx-auto max-w-sm text-sm text-slate-500">
            You haven&apos;t submitted any ownership claims yet. If you see an item you lost, submit a claim to coordinate recovery with the finder.
          </p>
          <Link
            to="/lost-and-found"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-indigo-700 transition"
          >
            Search Lost &amp; Found
          </Link>
        </div>
      )}
    </div>
  );
};
